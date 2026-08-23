import { useEffect, useState } from "react";
import MapView from "./MapView";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

const scenarioLabels = {
  transport: "Transport",
  hospital: "Hospital capacity",
  operating_room: "Operating room",
  delay: "Time delay",
};

const scenarioIcons = {
  transport: "🚑",
  hospital: "🏥",
  operating_room: "⚕",
  delay: "⏱",
};

// ============================================================
// HELPERS
// ============================================================

function formatTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function getStatusClass(value) {
  if (
    value === "Disrupted" ||
    value === "Unavailable" ||
    value === "Reduced"
  ) {
    return "status-danger";
  }

  return "status-healthy";
}

// ============================================================
// PATHWAY NODE STATUS
// Only turns red when the actual value changed
// from the ORIGINAL PLAN.
// ============================================================

function getPathwayNodeClass(
  node,
  result,
  originalPlan
) {
  if (!originalPlan || !result) {
    return "pathway-node pathway-node-healthy";
  }

  let changed = false;

  if (node === "organ") {
    changed =
      result.organ?.id !== originalPlan.organ?.id;
  }

  if (node === "transport") {
    changed =
      result.recommended_route !==
      originalPlan.recommended_route;
  }

  if (node === "hospital") {
    changed =
      result.destination !==
      originalPlan.destination;
  }

  if (node === "recipient") {
    changed =
      result.recipient?.id !==
      originalPlan.recipient?.id;
  }

  return changed
    ? "pathway-node pathway-node-danger"
    : "pathway-node pathway-node-healthy";
}

function getPathwayValueClass(
  node,
  result,
  originalPlan
) {
  if (!result || !originalPlan) {
    return "pathway-value";
  }

  let changed = false;

  if (node === "organ") {
    changed = result.organ?.id !== originalPlan.organ?.id;
  }

  if (node === "transport") {
    changed =
      result.recommended_route !== originalPlan.recommended_route;
  }

  if (node === "hospital") {
    changed =
      result.destination !== originalPlan.destination;
  }

  if (node === "recipient") {
    changed =
      result.recipient?.id !== originalPlan.recipient?.id;
  }

  return changed
    ? "pathway-value changed-value"
    : "pathway-value";
}

// ============================================================
// APP
// ============================================================

function App() {
  const [activeTab, setActiveTab] =
    useState("overview");

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [result, setResult] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [
    isTestingScenario,
    setIsTestingScenario,
  ] = useState(false);

  const [error, setError] =
    useState("");

  const [
    activeScenarios,
    setActiveScenarios,
  ] = useState([]);

  // ==========================================================
  // ORIGINAL PLAN
  // ==========================================================

  const [originalPlan, setOriginalPlan] =
    useState(null);

  // ==========================================================
  // SIMULATED TIME
  //
  // This timer is completely independent from scenarios.
  // Testing a scenario does NOT reset the timer.
  // ==========================================================

  const [timeRemaining, setTimeRemaining] =
    useState(() => {
      const saved =
        localStorage.getItem(
          "orvia_time_remaining"
        );

      return saved
        ? Number(saved)
        : 6 * 60 * 60 +
            29 * 60 +
            17;
    });

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    runSimulation([]);
  }, []);

  // ==========================================================
  // SAVE ORIGINAL PLAN
  // ==========================================================

  useEffect(() => {
    if (
      result &&
      !originalPlan &&
      activeScenarios.length === 0
    ) {
      setOriginalPlan({
        recommended_route:
          result.recommended_route,

        destination:
          result.destination,

        travel_time:
          result.travel_time,

        risk_score:
          result.risk_score,

        pathway_score:
          result.pathway_score,

        organ:
          result.organ,

        recipient:
          result.recipient,
      });
    }
  }, [
    result,
    originalPlan,
    activeScenarios,
  ]);

  // ==========================================================
  // COUNTDOWN
  //
  // Runs continuously.
  // Scenario testing does NOT affect this timer.
  // ==========================================================

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((previousTime) => {
        const nextTime = Math.max(
          previousTime - 1,
          0
        );

        localStorage.setItem(
          "orvia_time_remaining",
          String(nextTime)
        );

        return nextTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // ==========================================================
  // RUN SIMULATION
  // ==========================================================

  async function runSimulation(
    scenarios = activeScenarios
  ) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/simulate`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            scenarios,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "ORVIA simulation failed"
        );
      }

      const data =
        await response.json();

      setResult(data);
    } catch (err) {
      console.error(
        "ORVIA error:",
        err
      );

      setError(
        "ORVIA could not connect to the optimization engine."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // SCENARIO SELECTION
  // ==========================================================

  function handleScenario(scenario) {
    setActiveScenarios(
      (previousScenarios) => {
        if (
          previousScenarios.includes(
            scenario
          )
        ) {
          return previousScenarios.filter(
            (item) =>
              item !== scenario
          );
        }

        return [
          ...previousScenarios,
          scenario,
        ];
      }
    );
  }

  // ==========================================================
  // TEST SCENARIO
  // ==========================================================

  async function testSelectedScenario() {
    if (
      activeScenarios.length === 0
    ) {
      return;
    }

    setIsTestingScenario(true);

    try {
      await runSimulation(
        activeScenarios
      );

      setActiveTab("pathways");

      setTimeout(() => {
        document
          .getElementById("pathways")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 100);
    } finally {
      setIsTestingScenario(false);
    }
  }

  // ==========================================================
  // RESTORE ORIGINAL PLAN
  //
  // Restores pathway only.
  // Simulated timer is NOT reset.
  // ==========================================================

  async function restorePlan() {
    setActiveScenarios([]);

    setOriginalPlan((previousPlan) => previousPlan);

    await runSimulation([]);

    setActiveTab("pathways");

    setTimeout(() => {
      document
        .getElementById("pathways")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  }

  // ==========================================================
  // GOOGLE MAPS
  // ==========================================================

  function openGoogleMaps() {
    if (!result?.destination) {
      return;
    }

    const destinationCoordinates = {
      "Hospital A":
        "18.5314,73.8446",

      "Hospital B":
        "18.5432,73.8567",
    };

    const destination =
      destinationCoordinates[
        result.destination
      ];

    if (!destination) {
      return;
    }

    const origin =
      "18.5204,73.8567";

    const url =
      `https://www.google.com/maps/dir/?api=1` +
      `&origin=${origin}` +
      `&destination=${destination}` +
      `&travelmode=driving`;

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  }

  // ==========================================================
  // NAVIGATION
  // ==========================================================

  function navigateTo(tab) {
    setActiveTab(tab);

    setTimeout(() => {
      const element =
        document.getElementById(tab);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 80);
  }

  // ==========================================================
  // FORMAT SCENARIO
  // ==========================================================

  function formatScenarioName(
    scenario
  ) {
    return (
      scenarioLabels[scenario] ||
      scenario
    );
  }

  // ==========================================================
  // LOADING SCREEN
  // ==========================================================

  if (!result && loading) {
    return (
      <div className="loading-screen">

        <div className="loading-logo">

          <div className="loading-o">
            O
            <span>+</span>
          </div>

          <span className="loading-rvia">
            RVIA
          </span>

        </div>

        <p>
          Initializing optimization
          engine...
        </p>

      </div>
    );
  }

  // ==========================================================
  // ERROR SCREEN
  // ==========================================================

  if (!result && error) {
    return (
      <div className="error-screen">

        <div className="error-card">

          <div className="error-logo">
            O<span>+</span>
            <small>RVIA</small>
          </div>

          <h2>
            ORVIA is offline
          </h2>

          <p>{error}</p>

          <button
            onClick={() =>
              runSimulation([])
            }
          >
            Retry connection
          </button>

        </div>

      </div>
    );
  }

  if (!result) {
    return null;
  }

  // ==========================================================
  // RESULT DATA
  // ==========================================================

  const bottlenecks =
    Array.isArray(
      result.bottleneck
    )
      ? result.bottleneck
      : [];

  const explanation =
    result.explanation || {};

  const monitoring =
    result.monitoring || {};

  const alternatives =
    result.alternatives || [];

  // ==========================================================
  // PATHWAY STATUS
  // ==========================================================

  const pathwayIsFeasible =
    result.status !==
    "no_feasible_pathway";

  const pathwayStatusClass =
    pathwayIsFeasible
      ? "status-badge"
      : "status-badge danger";

  const pathwayStatusText =
    result.status === "replanned"
      ? "PATHWAY REASSESSED"
      : pathwayIsFeasible
      ? "PATHWAY FEASIBLE"
      : "NO FEASIBLE PATHWAY";

  // ==========================================================
  // CURRENT PLAN DISPLAY
  // ==========================================================

  const currentDestination =
    result.destination ||
    originalPlan?.destination ||
    "Unavailable";

  const currentRoute =
    result.recommended_route ||
    originalPlan?.recommended_route ||
    "No route";

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="app">

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <aside
        className={
          menuOpen
            ? "sidebar sidebar-open"
            : "sidebar"
        }
      >

        <div className="brand">

          <div className="brand-mark">

            <div className="brand-o">
              O
              <span>+</span>
            </div>

            <div className="brand-rvia">
              RVIA
            </div>

          </div>

        </div>

        <div className="menu-control">

          <span className="menu-label">
            MENU
          </span>

          <button
            className="menu-button"
            onClick={() =>
              setMenuOpen(
                (previous) =>
                  !previous
              )
            }
            aria-label="Toggle ORVIA navigation"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>

        </div>

        <nav
          className={
            menuOpen
              ? "navigation navigation-visible"
              : "navigation"
          }
        >

          {[
            ["overview", "Overview"],
            ["pathways", "Pathways"],
            ["map", "Map"],
            ["monitor", "Monitor"],
            ["scenarios", "Scenarios"],
          ].map(
            ([id, label]) => (

              <button
                key={id}
                className={
                  activeTab === id
                    ? "nav-item active"
                    : "nav-item"
                }
                onClick={() =>
                  navigateTo(id)
                }
              >
                {label}
              </button>

            )
          )}

        </nav>

        <div className="sidebar-status">

          <span className="status-dot" />

          <span>
            System Active
          </span>

        </div>

      </aside>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main className="main-content">

        {/* ====================================================
            OVERVIEW
        ==================================================== */}

        <section
          id="overview"
          className="hero-section"
        >

          <div className="hero-content">

            <p className="eyebrow">
              TRANSPLANT OPERATIONS
            </p>

            <div className="hero-title">

              <div className="hero-logo-o">
                O
                <span>+</span>
              </div>

              <div className="hero-logo-rvia">
                RVIA
              </div>

            </div>

            <h1>
              Organ Recovery & Viability
              Intelligence Assistant
            </h1>

            <p className="hero-description">
              ORVIA continuously evaluates
              transplant pathways,
              detects disruptions, compares
              alternatives, and identifies
              the best available pathway when
              conditions change.
            </p>

            <div className="hero-status">
              <span className="status-dot" />
              LIVE OPTIMIZATION ENGINE
            </div>

          </div>

          {/* ==================================================
              3D GLOBE
          ================================================== */}

          <div className="hero-globe">

            <div className="globe-aura" />

            <div className="orbit orbit-one">
              <span className="orbit-node orbit-node-one" />
            </div>

            <div className="orbit orbit-two">
              <span className="orbit-node orbit-node-two" />
            </div>

            <div className="orbit orbit-three">
              <span className="orbit-node orbit-node-three" />
            </div>

            <div className="globe">

              <div className="globe-grid horizontal-one" />
              <div className="globe-grid horizontal-two" />
              <div className="globe-grid horizontal-three" />

              <div className="globe-grid vertical-one" />
              <div className="globe-grid vertical-two" />
              <div className="globe-grid vertical-three" />

              <div className="globe-heart">
                ♡
              </div>

            </div>

          </div>

        </section>

        {/* ====================================================
            CURRENT PLAN
        ==================================================== */}

        <section
          id="pathways"
          className="current-plan-card"
        >

          <div className="section-heading">

            <div>

              <p className="card-label">
                CURRENT PLAN
              </p>

              <h2>
                Transplant Pathway
              </h2>

            </div>

          </div>

          {/* ==================================================
              SIMULATED TIME
              First row = label
              Second row = countdown
          ================================================== */}

          <div className="viability-card">

            <strong className="viability-label">
              SIMULATED TIME
            </strong>

            <strong className="viability-time">
              {formatTime(timeRemaining)}
            </strong>

          </div>

          {/* ==================================================
              PATHWAY INNER BOX
          ================================================== */}

          <div className="pathway-box">

            {/* ORGAN */}

            <div
              className={getPathwayNodeClass(
                "organ",
                result,
                originalPlan
              )}
            >

              <div className="node-icon">
                ♡
              </div>

              <div className="node-content">

                <strong>
                  Organ
                </strong>

                <span
                  className={getPathwayValueClass(
                    "organ",
                    result,
                    originalPlan
                  )}
                >
                  {result.organ?.type} #
                  {result.organ?.id}
                </span>

              </div>

            </div>

            <div className="pathway-arrow" aria-hidden="true">
              →
            </div>

            {/* TRANSPORT */}

            <div
              className={getPathwayNodeClass(
                "transport",
                result,
                originalPlan
              )}
            >

              <div className="node-icon">
                🚑
              </div>

              <div className="node-content">

                <strong>
                  Transport
                </strong>

                <span
                  className={getPathwayValueClass(
                    "transport",
                    result,
                    originalPlan
                  )}
                >
                  {currentRoute}
                </span>

              </div>

            </div>

            <div className="pathway-arrow" aria-hidden="true">
              →
            </div>

            {/* HOSPITAL */}

            <div
              className={getPathwayNodeClass(
                "hospital",
                result,
                originalPlan
              )}
            >

              <div className="node-icon">
                🏥
              </div>

              <div className="node-content">

                <strong>
                  Hospital
                </strong>

                <span
                  className={getPathwayValueClass(
                    "hospital",
                    result,
                    originalPlan
                  )}
                >
                  {currentDestination}
                </span>

              </div>

            </div>

            <div className="pathway-arrow" aria-hidden="true">
              →
            </div>

            {/* RECIPIENT */}

            <div
              className={getPathwayNodeClass(
                "recipient",
                result,
                originalPlan
              )}
            >

              <div className="node-icon">
                ♙
              </div>

              <div className="node-content">

                <strong>
                  Recipient
                </strong>

                <span
                  className={getPathwayValueClass(
                    "recipient",
                    result,
                    originalPlan
                  )}
                >
                  {result.recipient?.id ||
                    originalPlan?.recipient?.id ||
                    "Unavailable"}
                </span>

              </div>

            </div>

          </div>

        </section>

        {/* ====================================================
            ORVIA ANALYSIS
        ==================================================== */}

        <section className="analysis-card">

          <div className="analysis-header">
            <h2 className="analysis-main-title">
              ORVIA ANALYSIS
            </h2>
          </div>

          {bottlenecks.length > 0 && (

            <div className="analysis-grid">

              {bottlenecks.map(
                (item, index) => (

                  <div
                    className="analysis-item"
                    key={
                      item.type ||
                      `${item.label}-${index}`
                    }
                  >

                    <div className="analysis-icon">
                      ⚠
                    </div>

                    <div>

                      <strong>
                        {item.label ||
                          formatScenarioName(
                            item.type
                          )}
                      </strong>

                      <p>
                        {item.message ||
                          "This condition affects the current pathway."}
                      </p>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

          <div className="decision-explanation">
            <div className="decision-title">
              <strong>
                Why ORVIA chose this pathway
              </strong>
            </div>

            <p>
              {explanation.summary ||
                result.message ||
                "ORVIA compared the available options and selected the pathway that best fits the current conditions."}
            </p>

            {explanation.details && (
              <p>
                {explanation.details}
              </p>
            )}

            {explanation.action && (
              <p>
                {explanation.action}
              </p>
            )}

            {activeScenarios.length > 0 && (
              <div className="analysis-readable-breakdown">
                <strong>In simple terms</strong>
                <p>
                  ORVIA first checks what changed in the 
                  situation. It then compares the available pathway
                  options and selects the option that can still be
                  completed under the current conditions.
                </p>
                <p>
                  The red pathway label and value show exactly which
                  part of the original plan changed. The other pathway
                  elements stay unchanged unless ORVIA needs to modify them.
                </p>
              </div>
            )}
          </div>

          <div className="decision-notice">

            <div className="notice-icon">
              !
            </div>

            <div>

              <strong>
                Human decision required
              </strong>

              <p>
                {result.decision_notice ||
                  "ORVIA provides decision support only. The authorized transplant team makes the final clinical decision."}
              </p>

            </div>

          </div>

          <div className="decision-details">

            <div>

              <span>
                Travel time
              </span>

              <strong>
                {result.travel_time ?? "—"}

                <small>
                  {" "}min
                </small>

              </strong>

            </div>

            <div>

              <span>
                Risk score
              </span>

              <strong>
                {result.risk_score ?? "—"}
              </strong>

            </div>

            <div>

              <span>
                Pathway score
              </span>

              <strong>
                {result.pathway_score ?? "—"}

                <small>
                  /100
                </small>

              </strong>

            </div>

          </div>

        </section>

        {/* ====================================================
            PATHWAY OPTIONS
        ==================================================== */}

        <section className="section">

          <div className="section-heading">

            <div>

              <p className="card-label">
                PATHWAY OPTIONS
              </p>

              <h2>
                Available routes
              </h2>

            </div>

          </div>

          <div className="route-options">

            {alternatives.map(
              (alternative) => (

                <div
                  key={
                    alternative.route
                  }
                  className={
                    `route-option ${alternative.status}`
                  }
                >

                  <div className="route-icon">
                    🚑
                  </div>

                  <div className="route-content">

                    <strong>
                      {alternative.route}
                    </strong>

                    <p>
                      {alternative.reason}
                    </p>

                  </div>

                  <span className="route-status">
                    {alternative.status}
                  </span>

                </div>

              )
            )}

          </div>

        </section>

        {/* ====================================================
            MAP
        ==================================================== */}

        <section
          id="map"
          className="map-section"
        >

          <div className="section-heading">

            <div>

              <p className="card-label">
                LIVE ROUTE
              </p>

              <h2>
                Pathway Map
              </h2>

            </div>

            <button
              className="google-link"
              onClick={
                openGoogleMaps
              }
            >
              Google Maps ↗
            </button>

          </div>

          <div className="map-card">

            <MapView
              route={
                result.recommended_route ||
                "Route A"
              }
              destination={
                result.destination ||
                "Hospital A"
              }
              travelTime={
                result.travel_time || 0
              }
            />

          </div>

        </section>

        {/* ====================================================
            MONITORING
        ==================================================== */}

        <section
          id="monitor"
          className="monitor-section"
        >

          <div className="panel">

            <p className="card-label">
              MONITORING
            </p>

            <h2>
              System Status
            </h2>

            <div className="status-list">

              <div className="status-row">

                <span>
                  Transport
                </span>

                <strong
                  className={getStatusClass(
                    monitoring.transport
                  )}
                >
                  {monitoring.transport ||
                    "Operational"}
                </strong>

              </div>

              <div className="status-row">

                <span>
                  Hospital capacity
                </span>

                <strong
                  className={getStatusClass(
                    monitoring.hospital_capacity
                  )}
                >
                  {monitoring.hospital_capacity ||
                    "Available"}
                </strong>

              </div>

              <div className="status-row">

                <span>
                  Operating room
                </span>

                <strong
                  className={getStatusClass(
                    monitoring.operating_room
                  )}
                >
                  {monitoring.operating_room ||
                    "Available"}
                </strong>

              </div>

              <div className="status-row">

                <span>
                  Time margin
                </span>

                <strong
                  className={getStatusClass(
                    monitoring.time_margin
                  )}
                >
                  {monitoring.time_margin ||
                    "Healthy"}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ====================================================
            SCENARIO LAB
        ==================================================== */}

        <section
          id="scenarios"
          className="scenario-section"
        >

          <div className="scenario-header">

            <div>

              <p className="card-label">
                SCENARIO LAB
              </p>

              <h2>
                Test the pathway
              </h2>

              <p>
                Introduce one or more
                simulated disruptions and
                let ORVIA reassess the
                pathway.
              </p>

            </div>

            <div className="simulation-indicator">

              <span />

              SIMULATION MODE

            </div>

          </div>

          <div className="scenario-buttons">

            {Object.entries(
              scenarioLabels
            ).map(
              ([scenario, label]) => {

                const isSelected =
                  activeScenarios.includes(
                    scenario
                  );

                return (
                  <button
                    key={scenario}
                    className={
                      isSelected
                        ? "scenario-active"
                        : ""
                    }
                    onClick={() =>
                      handleScenario(
                        scenario
                      )
                    }
                    disabled={
                      loading ||
                      isTestingScenario
                    }
                    aria-pressed={
                      isSelected
                    }
                  >

                    <span className="scenario-icon">
                      {
                        scenarioIcons[
                          scenario
                        ]
                      }
                    </span>

                    <span>
                      {label}
                    </span>

                  </button>
                );
              }
            )}

          </div>

          {activeScenarios.length > 0 && (

            <div className="active-disruptions">

              <strong>
                Selected simulations
              </strong>

              <div className="active-tags">

                {activeScenarios.map(
                  (scenario) => (

                    <span
                      key={scenario}
                    >

                      {
                        scenarioIcons[
                          scenario
                        ]
                      }{" "}

                      {formatScenarioName(
                        scenario
                      )}

                    </span>

                  )
                )}

              </div>

            </div>

          )}

          {loading && (

            <div className="simulation-running">

              <span className="spinner" />

              Analyzing the selected scenario...

            </div>

          )}

          <button
            className="break-button"
            onClick={
              testSelectedScenario
            }
            disabled={
              loading ||
              isTestingScenario ||
              activeScenarios.length === 0
            }
          >
            {isTestingScenario
              ? "Testing Scenario..."
              : "Test Scenario →"}
          </button>

          <button
            className="break-button"
            onClick={restorePlan}
            disabled={
              loading ||
              isTestingScenario
            }
          >
            {loading
              ? "Running ORVIA..."
              : "Restore the Plan →"}
          </button>

        </section>

        {/* ====================================================
            FINAL DECISION
        ==================================================== */}

        <section className="final-decision">

          <p className="card-label">
            ORVIA DECISION
          </p>

          <h2>
            Why this pathway?
          </h2>

          <p className="final-summary">
            {explanation.summary ||
              result.message}
          </p>

          <div className="final-choice">

            <span>
              SELECTED PATHWAY
            </span>

            <strong>
              {result.recommended_route ||
                "No feasible route"}
            </strong>

            {result.destination && (

              <p>

                ORVIA selected this route
                because it is the best
                feasible simulated option
                for{" "}

                <strong>
                  {result.destination}
                </strong>

                {" "}with a simulated travel
                time of{" "}

                <strong>
                  {result.travel_time} minutes
                </strong>.

              </p>

            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default App;
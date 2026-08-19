from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Any


# ============================================================
# ORVIA
# Organ Recovery & Viability Intelligence Assistant
#
# SIMULATION / DECISION-SUPPORT ENGINE
#
# This engine models operational transplant-pathway scenarios.
# It does NOT make real clinical decisions.
# ============================================================

app = FastAPI(
    title="ORVIA Optimization Engine",
    description=(
        "Simulated multi-factor transplant pathway "
        "optimization and decision-support engine."
    ),
    version="4.0.0",
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# REQUEST MODEL
#
# scenario/scenarios are strings rather than Literal values.
# This makes the engine extensible.
#
# Example:
#
# {
#   "scenarios": [
#       "transport",
#       "hospital",
#       "delay",
#       "weather"
#   ]
# }
# ============================================================

class SimulationRequest(BaseModel):

    scenario: str = "none"

    scenarios: list[str] = Field(
        default_factory=list
    )

    # Backwards compatibility
    transport_failure: bool = False
    hospital_failure: bool = False
    operating_room_failure: bool = False


# ============================================================
# ORGAN
# ============================================================

ORGAN = {
    "id": "K174",
    "type": "Kidney",

    # IMPORTANT:
    # This is a SIMULATED value for the hackathon.
    "viability_minutes": 390,
}


# ============================================================
# RECIPIENTS
#
# In this simulation each receiving hospital has a simulated
# recipient associated with it.
# ============================================================

RECIPIENTS = {

    "Hospital A": {
        "id": "PATIENT-A",
        "hospital": "Hospital A",
    },

    "Hospital B": {
        "id": "PATIENT-B",
        "hospital": "Hospital B",
    },

    "Hospital C": {
        "id": "PATIENT-C",
        "hospital": "Hospital C",
    },

}


# ============================================================
# HOSPITALS
#
# More hospitals can be added without changing the optimizer.
# ============================================================

HOSPITALS = {

    "Hospital A": {
        "capacity": True,
        "operating_room": True,
    },

    "Hospital B": {
        "capacity": True,
        "operating_room": True,
    },

    "Hospital C": {
        "capacity": True,
        "operating_room": True,
    },

}


# ============================================================
# PATHWAYS
#
# A pathway is defined by:
#
# - route
# - destination
# - travel time
# - risk
# - pathway type
#
# The optimizer evaluates ALL pathways.
# ============================================================

ROUTES = {

    "Route A": {
        "id": "A",
        "destination": "Hospital A",
        "travel_time": 36,
        "risk_score": 2,
        "type": "primary",
    },

    "Route B": {
        "id": "B",
        "destination": "Hospital A",
        "travel_time": 48,
        "risk_score": 1,
        "type": "fallback",
    },

    "Route C": {
        "id": "C",
        "destination": "Hospital B",
        "travel_time": 62,
        "risk_score": 3,
        "type": "diversion",
    },

    "Route D": {
        "id": "D",
        "destination": "Hospital C",
        "travel_time": 78,
        "risk_score": 4,
        "type": "extended diversion",
    },

}


# ============================================================
# SCENARIO REGISTRY
#
# This is the important upgrade.
#
# ORVIA is no longer limited to four scenarios.
#
# New operational scenarios can be added here.
# ============================================================

SCENARIOS = {

    "transport": {
        "label": "Transport",
        "short_description": (
            "The primary transport pathway is disrupted."
        ),
    },

    "hospital": {
        "label": "Hospital capacity",
        "short_description": (
            "The primary receiving hospital cannot receive "
            "the organ."
        ),
    },

    "operating_room": {
        "label": "Operating room",
        "short_description": (
            "The primary hospital's operating room is unavailable."
        ),
    },

    "delay": {
        "label": "Time delay",
        "short_description": (
            "The journey takes longer than expected."
        ),
    },

    "weather": {
        "label": "Severe weather",
        "short_description": (
            "Weather conditions increase simulated travel time."
        ),
    },

    "traffic": {
        "label": "Traffic disruption",
        "short_description": (
            "Traffic increases simulated travel time."
        ),
    },

    "road_closure": {
        "label": "Road closure",
        "short_description": (
            "A simulated road closure affects selected routes."
        ),
    },

    "vehicle_failure": {
        "label": "Transport vehicle failure",
        "short_description": (
            "The assigned transport vehicle is unavailable."
        ),
    },

    "communication_failure": {
        "label": "Communication failure",
        "short_description": (
            "Communication between pathway components is disrupted."
        ),

    },

    "recipient_unavailable": {
        "label": "Recipient unavailable",
        "short_description": (
            "The simulated recipient cannot receive the organ "
            "under the current scenario."
        ),
    },

    "documentation_delay": {
        "label": "Documentation delay",
        "short_description": (
            "Required simulated documentation introduces delay."
        ),
    },

}


# ============================================================
# SCENARIO ALIASES
#
# Makes the API tolerant of different frontend names.
# ============================================================

SCENARIO_ALIASES = {

    "transport_failure": "transport",
    "hospital_failure": "hospital",
    "operating_room_failure": "operating_room",
    "or_failure": "operating_room",
    "traffic_delay": "traffic",
    "roadblock": "road_closure",
    "vehicle": "vehicle_failure",
    "communication": "communication_failure",
    "documentation": "documentation_delay",

}


# ============================================================
# ROOT
# ============================================================

@app.get("/")
def root():

    return {
        "system": "ORVIA",
        "status": "online",
        "version": "4.0.0",
        "mode": "simulation",
        "message": (
            "ORVIA decision-support engine is running."
        ),
    }


# ============================================================
# HEALTH
# ============================================================

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "engine": "ORVIA Optimization Engine",
        "version": "4.0.0",
        "mode": "simulation",
    }


# ============================================================
# AVAILABLE SCENARIOS
#
# Frontend can call this endpoint instead of hard-coding
# scenario names.
# ============================================================

@app.get("/scenarios")
def available_scenarios():

    return {
        "scenarios": [
            {
                "id": key,
                "label": value["label"],
                "description": value["short_description"],
            }
            for key, value in SCENARIOS.items()
        ]
    }


# ============================================================
# NORMALIZE SCENARIO NAME
# ============================================================

def normalize_scenario(
    scenario: str,
) -> str:

    value = scenario.strip().lower()

    return SCENARIO_ALIASES.get(
        value,
        value,
    )


# ============================================================
# GET ACTIVE SCENARIOS
# ============================================================

def get_active_scenarios(
    request: SimulationRequest,
) -> list[str]:

    active = []

    incoming = []

    incoming.extend(
        request.scenarios
    )

    if request.scenario != "none":
        incoming.append(
            request.scenario
        )

    # Backwards-compatible flags
    if request.transport_failure:
        incoming.append("transport")

    if request.hospital_failure:
        incoming.append("hospital")

    if request.operating_room_failure:
        incoming.append(
            "operating_room"
        )

    for scenario in incoming:

        normalized = normalize_scenario(
            scenario
        )

        if (
            normalized != "none"
            and normalized not in active
        ):
            active.append(normalized)

    return active


# ============================================================
# HOSPITAL STATUS
# ============================================================

def get_hospital_status(
    active_scenarios: list[str],
) -> dict[str, dict[str, bool]]:

    hospitals = {

        name: {
            "capacity": data["capacity"],
            "operating_room": data["operating_room"],
        }

        for name, data in HOSPITALS.items()

    }

    # --------------------------------------------------------
    # Hospital A capacity
    # --------------------------------------------------------

    if "hospital" in active_scenarios:

        hospitals["Hospital A"]["capacity"] = False

    # --------------------------------------------------------
    # Hospital A operating room
    # --------------------------------------------------------

    if "operating_room" in active_scenarios:

        hospitals["Hospital A"]["operating_room"] = False

    # --------------------------------------------------------
    # Recipient unavailable
    #
    # For simulation purposes, Patient A becomes unavailable.
    # --------------------------------------------------------

    if "recipient_unavailable" in active_scenarios:

        hospitals["Hospital A"]["capacity"] = False

    return hospitals


# ============================================================
# ROUTE TIME MODIFIERS
# ============================================================

def get_travel_time(
    route_name: str,
    active_scenarios: list[str],
) -> int:

    base_time = ROUTES[
        route_name
    ]["travel_time"]

    additional_time = 0

    # --------------------------------------------------------
    # General delay
    # --------------------------------------------------------

    if "delay" in active_scenarios:

        additional_time += 15

    # --------------------------------------------------------
    # Weather
    # --------------------------------------------------------

    if "weather" in active_scenarios:

        additional_time += 20

    # --------------------------------------------------------
    # Traffic
    # --------------------------------------------------------

    if "traffic" in active_scenarios:

        additional_time += 15

    # --------------------------------------------------------
    # Documentation
    # --------------------------------------------------------

    if "documentation_delay" in active_scenarios:

        additional_time += 10

    # --------------------------------------------------------
    # Communication
    # --------------------------------------------------------

    if "communication_failure" in active_scenarios:

        additional_time += 10

    return (
        base_time
        + additional_time
    )


# ============================================================
# ROUTE DISRUPTION CHECK
# ============================================================

def route_is_transport_disrupted(
    route_name: str,
    active_scenarios: list[str],
) -> bool:

    # Primary route is affected by transport disruption.
    if (
        "transport" in active_scenarios
        and route_name == "Route A"
    ):
        return True

    # Vehicle failure affects primary route.
    if (
        "vehicle_failure" in active_scenarios
        and route_name == "Route A"
    ):
        return True

    # Road closure affects selected routes.
    if (
        "road_closure" in active_scenarios
        and route_name in {
            "Route A",
            "Route B",
        }
    ):
        return True

    return False


# ============================================================
# ROUTE UNAVAILABLE REASON
# ============================================================

def get_route_unavailable_reason(
    route_name: str,
    active_scenarios: list[str],
) -> str | None:

    route = ROUTES[
        route_name
    ]

    destination = route[
        "destination"
    ]

    hospitals = get_hospital_status(
        active_scenarios
    )

    # --------------------------------------------------------
    # TRANSPORT
    # --------------------------------------------------------

    if route_is_transport_disrupted(
        route_name,
        active_scenarios,
    ):

        if (
            "road_closure"
            in active_scenarios
        ):

            return (
                "A simulated road closure affects "
                "this route."
            )

        if (
            "vehicle_failure"
            in active_scenarios
        ):

            return (
                "The assigned transport vehicle "
                "is unavailable."
            )

        return (
            "The primary transport route is disrupted."
        )

    # --------------------------------------------------------
    # HOSPITAL CAPACITY
    # --------------------------------------------------------

    if not hospitals[
        destination
    ]["capacity"]:

        return (
            f"{destination} cannot receive "
            "the organ under the current simulation."
        )

    # --------------------------------------------------------
    # OPERATING ROOM
    # --------------------------------------------------------

    if not hospitals[
        destination
    ]["operating_room"]:

        return (
            f"{destination} does not currently "
            "have an available operating room."
        )

    # --------------------------------------------------------
    # TRAVEL TIME
    # --------------------------------------------------------

    travel_time = get_travel_time(
        route_name,
        active_scenarios,
    )

    if (
        travel_time
        >= ORGAN["viability_minutes"]
    ):

        return (
            "This pathway would take too long "
            "for the simulated viability window."
        )

    return None


# ============================================================
# ROUTE EVALUATION
# ============================================================

def evaluate_routes(
    active_scenarios: list[str],
) -> list[dict[str, Any]]:

    candidates = []

    for route_name, route in ROUTES.items():

        reason = get_route_unavailable_reason(
            route_name,
            active_scenarios,
        )

        if reason is not None:
            continue

        travel_time = get_travel_time(
            route_name,
            active_scenarios,
        )

        risk_score = route[
            "risk_score"
        ]

        # Additional simulated risk
        if "weather" in active_scenarios:
            risk_score += 1

        if "traffic" in active_scenarios:
            risk_score += 1

        if "communication_failure" in active_scenarios:
            risk_score += 1

        # Lower score = better pathway.
        pathway_cost = (
            travel_time
            + (risk_score * 10)
        )

        candidates.append({

            "name": route_name,

            "id": route["id"],

            "destination": route[
                "destination"
            ],

            "travel_time": travel_time,

            "risk_score": risk_score,

            "cost": pathway_cost,

            "type": route["type"],

        })

    candidates.sort(
        key=lambda item: (
            item["cost"],
            item["travel_time"],
            item["risk_score"],
        )
    )

    return candidates


# ============================================================
# PATHWAY SCORE
# ============================================================

def calculate_pathway_score(
    selected: dict[str, Any] | None,
    active_scenarios: list[str],
) -> int:

    if selected is None:
        return 0

    score = 100

    score -= int(
        selected["travel_time"] / 4
    )

    score -= (
        selected["risk_score"] * 5
    )

    score -= (
        len(active_scenarios) * 3
    )

    return max(
        0,
        min(score, 100),
    )


# ============================================================
# SIMPLE SCENARIO EXPLANATIONS
# ============================================================

SCENARIO_EXPLANATIONS = {

    "transport": {

        "title": "Transport route disrupted",

        "what_happened": (
            "The usual transport route is no longer available."
        ),

        "what_changed": (
            "ORVIA checked the other transport pathways "
            "instead of immediately changing the receiving hospital."
        ),

        "why": (
            "A fallback route can still reach the original "
            "hospital within the simulated time window."
        ),

    },

    "hospital": {

        "title": "Hospital capacity unavailable",

        "what_happened": (
            "Hospital A cannot receive the organ in this simulation."
        ),

        "what_changed": (
            "ORVIA removed pathways that end at Hospital A "
            "and checked other receiving hospitals."
        ),

        "why": (
            "The organ needs a receiving hospital with available "
            "capacity for the simulated pathway to continue."
        ),

    },

    "operating_room": {

        "title": "Operating room unavailable",

        "what_happened": (
            "Hospital A does not have an available operating room "
            "under the current simulation."
        ),

        "what_changed": (
            "ORVIA removed pathways that depend on that unavailable "
            "operating room and checked alternative hospitals."
        ),

        "why": (
            "The pathway must end at a hospital where the simulated "
            "operating room requirement can be met."
        ),

    },

    "delay": {

        "title": "Travel delay detected",

        "what_happened": (
            "The simulated journey is taking longer than expected."
        ),

        "what_changed": (
            "ORVIA recalculated the travel time for every pathway."
        ),

        "why": (
            "A shorter feasible pathway can preserve more of the "
            "simulated time margin."
        ),

    },

    "weather": {

        "title": "Weather disruption detected",

        "what_happened": (
            "Severe weather is increasing simulated travel times."
        ),

        "what_changed": (
            "ORVIA recalculated each route using the updated "
            "travel conditions."
        ),

        "why": (
            "The selected pathway provides the best balance of "
            "travel time and simulated risk."
        ),

    },

    "traffic": {

        "title": "Traffic disruption detected",

        "what_happened": (
            "Traffic is increasing the simulated travel time."
        ),

        "what_changed": (
            "ORVIA compared the updated travel times across "
            "all available pathways."
        ),

        "why": (
            "The selected route has the lowest overall simulated "
            "pathway cost among the feasible options."
        ),

    },

    "road_closure": {

        "title": "Road closure detected",

        "what_happened": (
            "A simulated road closure makes some routes unavailable."
        ),

        "what_changed": (
            "ORVIA removed the affected routes and evaluated "
            "the remaining pathways."
        ),

        "why": (
            "The selected pathway is the best remaining feasible "
            "option in the simulation."
        ),

    },

    "vehicle_failure": {

        "title": "Transport vehicle unavailable",

        "what_happened": (
            "The assigned transport vehicle is unavailable."
        ),

        "what_changed": (
            "ORVIA removed the affected primary pathway and "
            "checked the available fallback routes."
        ),

        "why": (
            "A fallback route can continue the simulated pathway "
            "without unnecessarily changing the destination."
        ),

    },

    "communication_failure": {

        "title": "Communication disruption detected",

        "what_happened": (
            "A simulated communication problem is adding "
            "time to the pathway."
        ),

        "what_changed": (
            "ORVIA increased the simulated pathway time and "
            "re-evaluated all routes."
        ),

        "why": (
            "The selected pathway provides the strongest remaining "
            "combination of time and simulated risk."
        ),

    },

    "recipient_unavailable": {

        "title": "Recipient pathway unavailable",

        "what_happened": (
            "The original simulated recipient cannot receive "
            "the organ under this scenario."
        ),

        "what_changed": (
            "ORVIA removed pathways leading to that recipient "
            "and checked other simulated receiving hospitals."
        ),

        "why": (
            "The pathway must lead to an available simulated "
            "recipient and receiving hospital."
        ),

    },

    "documentation_delay": {

        "title": "Documentation delay detected",

        "what_happened": (
            "Required simulated documentation is adding time "
            "to the pathway."
        ),

        "what_changed": (
            "ORVIA recalculated the expected travel window "
            "for every available pathway."
        ),

        "why": (
            "The selected pathway preserves the strongest "
            "remaining simulated time margin."
        ),

    },

}


# ============================================================
# BUILD HUMAN EXPLANATION
# ============================================================

def build_explanation(
    active_scenarios: list[str],
    selected: dict[str, Any] | None,
    candidates: list[dict[str, Any]],
) -> dict[str, Any]:

    # --------------------------------------------------------
    # NO PATHWAY
    # --------------------------------------------------------

    if selected is None:

        detected = [
            SCENARIOS[s]["label"]
            for s in active_scenarios
            if s in SCENARIOS
        ]

        factor_text = (
            ", ".join(detected)
            if detected
            else "the current conditions"
        )

        return {

            "title": "No feasible simulated pathway",

            "summary": (
                "ORVIA could not find a pathway that "
                "meets all simulated constraints."
            ),

            "details": (
                f"ORVIA checked the available pathways "
                f"against {factor_text}. Every remaining "
                "option was either disrupted, unavailable, "
                "or outside the simulated viability window."
            ),

            "action": (
                "The system does not force a route when "
                "no feasible option remains."
            ),

            "steps": [
                {
                    "scenario": SCENARIO_EXPLANATIONS[s]["title"],
                    "what_happened":
                        SCENARIO_EXPLANATIONS[s]["what_happened"],
                    "what_changed":
                        SCENARIO_EXPLANATIONS[s]["what_changed"],
                    "why":
                        SCENARIO_EXPLANATIONS[s]["why"],
                }
                for s in active_scenarios
                if s in SCENARIO_EXPLANATIONS
            ],

        }

    destination = selected[
        "destination"
    ]

    recipient = RECIPIENTS[
        destination
    ]

    # --------------------------------------------------------
    # NORMAL
    # --------------------------------------------------------

    if not active_scenarios:

        return {

            "title": "Current pathway looks feasible",

            "summary": (
                f"The organ can currently travel to "
                f"{destination} using {selected['name']}."
            ),

            "details": (
                f"The simulated journey takes "
                f"{selected['travel_time']} minutes. "
                f"This is within the simulated "
                f"{ORGAN['viability_minutes']}-minute "
                "viability window."
            ),

            "action": (
                "No simulated disruption currently "
                "requires a pathway change."
            ),

            "steps": [],

        }

    # --------------------------------------------------------
    # SCENARIO-BY-SCENARIO EXPLANATION
    # --------------------------------------------------------

    steps = []

    for scenario in active_scenarios:

        explanation = (
            SCENARIO_EXPLANATIONS.get(
                scenario
            )
        )

        if explanation is None:
            continue

        steps.append({

            "scenario": explanation["title"],

            "what_happened":
                explanation["what_happened"],

            "what_changed":
                explanation["what_changed"],

            "why":
                explanation["why"],

        })

    # --------------------------------------------------------
    # FINAL DECISION
    # --------------------------------------------------------

    selected_route = selected[
        "name"
    ]

    summary = (
        f"ORVIA found a feasible simulated pathway: "
        f"{selected_route} to {destination}."
    )

    details = (
        f"It takes {selected['travel_time']} minutes "
        f"with a simulated risk score of "
        f"{selected['risk_score']}. "
        "ORVIA selected it after comparing the "
        "remaining feasible pathways."
    )

    action = (
        f"The simulated recipient is "
        f"{recipient['id']} at {destination}."
    )

    return {

        "title": (
            "ORVIA found a feasible alternative"
        ),

        "summary": summary,

        "details": details,

        "action": action,

        "steps": steps,

    }


# ============================================================
# BOTTLENECKS
# ============================================================

def build_bottlenecks(
    active_scenarios: list[str],
) -> list[dict[str, str]]:

    bottlenecks = []

    for scenario in active_scenarios:

        if scenario not in SCENARIO_EXPLANATIONS:
            continue

        explanation = (
            SCENARIO_EXPLANATIONS[
                scenario
            ]
        )

        bottlenecks.append({

            "type": scenario,

            "label": SCENARIOS[
                scenario
            ]["label"],

            "message": (
                explanation[
                    "what_happened"
                ]
            ),

            "simple_message": (
                explanation[
                    "why"
                ]
            ),

        })

    return bottlenecks


# ============================================================
# ALTERNATIVES
# ============================================================

def build_alternatives(
    active_scenarios: list[str],
    candidates: list[dict[str, Any]],
) -> list[dict[str, Any]]:

    selected_name = (
        candidates[0]["name"]
        if candidates
        else None
    )

    alternatives = []

    for route_name in ROUTES:

        route = ROUTES[
            route_name
        ]

        reason = get_route_unavailable_reason(
            route_name,
            active_scenarios,
        )

        if route_name == selected_name:

            alternatives.append({

                "route": route_name,

                "destination":
                    route["destination"],

                "status": "selected",

                "reason": (
                    "Best remaining feasible "
                    "pathway in this simulation."
                ),

            })

        elif reason:

            alternatives.append({

                "route": route_name,

                "destination":
                    route["destination"],

                "status": "unavailable",

                "reason": reason,

            })

        else:

            alternatives.append({

                "route": route_name,

                "destination":
                    route["destination"],

                "status": "feasible",

                "reason": (
                    "Feasible, but another pathway "
                    "has a lower simulated overall cost."
                ),

            })

    return alternatives


# ============================================================
# MONITORING STATUS
# ============================================================

def build_monitoring_status(
    active_scenarios: list[str],
) -> dict[str, str]:

    return {

        "transport": (
            "Disrupted"
            if (
                "transport"
                in active_scenarios
                or "vehicle_failure"
                in active_scenarios
                or "road_closure"
                in active_scenarios
            )
            else "Operational"
        ),

        "hospital_capacity": (
            "Unavailable"
            if (
                "hospital"
                in active_scenarios
                or "recipient_unavailable"
                in active_scenarios
            )
            else "Available"
        ),

        "operating_room": (
            "Unavailable"
            if "operating_room"
            in active_scenarios
            else "Available"
        ),

        "time_margin": (
            "Reduced"
            if any(
                scenario in active_scenarios
                for scenario in [
                    "delay",
                    "weather",
                    "traffic",
                    "communication_failure",
                    "documentation_delay",
                ]
            )
            else "Healthy"
        ),

    }


# ============================================================
# HUMAN DECISION NOTICE
# ============================================================

def build_decision_notice() -> str:

    return (
        "ORVIA provides simulated decision support. "
        "It compares pathways and explains its reasoning, "
        "but it does not make the final medical decision. "
        "The authorized transplant team must make the "
        "final clinical and operational decision."
    )


# ============================================================
# SIMULATION
# ============================================================

@app.post("/simulate")
def simulate(
    request: SimulationRequest,
):

    # --------------------------------------------------------
    # 1. NORMALIZE INPUT
    # --------------------------------------------------------

    active_scenarios = get_active_scenarios(
        request
    )

    # --------------------------------------------------------
    # 2. EVALUATE ALL PATHWAYS
    # --------------------------------------------------------

    candidates = evaluate_routes(
        active_scenarios
    )

    # --------------------------------------------------------
    # 3. NO DISRUPTION
    # --------------------------------------------------------

    if not active_scenarios:

        selected = candidates[0]

        destination = selected[
            "destination"
        ]

        recipient = RECIPIENTS[
            destination
        ]

        explanation = build_explanation(
            [],
            selected,
            candidates,
        )

        return {

            "organ": ORGAN,

            "recipient": recipient,

            "status": "feasible",

            "scenario": "none",

            "active_scenarios": [],

            "bottleneck": [],

            "recommended_route":
                selected["name"],

            "route_id":
                selected["id"],

            "destination":
                destination,

            "travel_time":
                selected["travel_time"],

            "risk_score":
                selected["risk_score"],

            "pathway_score":
                82,

            "message":
                explanation["summary"],

            "explanation":
                explanation,

            "alternatives":
                build_alternatives(
                    [],
                    candidates,
                ),

            "monitoring":
                build_monitoring_status(
                    []
                ),

            "human_decision_required":
                True,

            "decision_notice":
                build_decision_notice(),

        }

    # --------------------------------------------------------
    # 4. NO FEASIBLE PATHWAY
    # --------------------------------------------------------

    if not candidates:

        explanation = build_explanation(
            active_scenarios,
            None,
            candidates,
        )

        return {

            "organ": ORGAN,

            "recipient": None,

            "status":
                "no_feasible_pathway",

            "scenario":
                "+".join(
                    active_scenarios
                ),

            "active_scenarios":
                active_scenarios,

            "bottleneck":
                build_bottlenecks(
                    active_scenarios
                ),

            "recommended_route":
                None,

            "route_id":
                None,

            "destination":
                None,

            "travel_time":
                None,

            "risk_score":
                None,

            "pathway_score":
                0,

            "message":
                explanation["summary"],

            "explanation":
                explanation,

            "alternatives":
                build_alternatives(
                    active_scenarios,
                    candidates,
                ),

            "monitoring":
                build_monitoring_status(
                    active_scenarios
                ),

            "human_decision_required":
                True,

            "decision_notice":
                build_decision_notice(),

        }

    # --------------------------------------------------------
    # 5. BEST PATHWAY
    # --------------------------------------------------------

    selected = candidates[0]

    destination = selected[
        "destination"
    ]

    recipient = RECIPIENTS[
        destination
    ]

    pathway_score = (
        calculate_pathway_score(
            selected,
            active_scenarios,
        )
    )

    explanation = build_explanation(
        active_scenarios,
        selected,
        candidates,
    )

    # --------------------------------------------------------
    # 6. FINAL RESPONSE
    # --------------------------------------------------------

    return {

        "organ": ORGAN,

        "recipient": recipient,

        "status": "replanned",

        "scenario": (
            active_scenarios[0]
            if len(active_scenarios) == 1
            else "+".join(
                active_scenarios
            )
        ),

        "active_scenarios":
            active_scenarios,

        "bottleneck":
            build_bottlenecks(
                active_scenarios
            ),

        "recommended_route":
            selected["name"],

        "route_id":
            selected["id"],

        "destination":
            destination,

        "travel_time":
            selected["travel_time"],

        "risk_score":
            selected["risk_score"],

        "pathway_score":
            pathway_score,

        "message":
            explanation["summary"],

        "explanation":
            explanation,

        "alternatives":
            build_alternatives(
                active_scenarios,
                candidates,
            ),

        "monitoring":
            build_monitoring_status(
                active_scenarios
            ),

        "human_decision_required":
            True,

        "decision_notice":
            build_decision_notice(),

    }
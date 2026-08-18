from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal

app = FastAPI(
    title="ORVIA Optimization Engine",
    description="Simulated pathway optimization engine for ORVIA",
    version="1.0.0",
)

# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# DATA MODELS
# --------------------------------------------------

ScenarioType = Literal[
    "none",
    "transport",
    "hospital",
    "operating_room",
    "delay",
]


class SimulationRequest(BaseModel):
    scenario: ScenarioType = "none"

    # Keep these so the existing frontend request
    # continues to work.
    transport_failure: bool = False
    hospital_failure: bool = False
    operating_room_failure: bool = False


# --------------------------------------------------
# DEMO PATHWAY DATA
# --------------------------------------------------

ORGAN = {
    "id": "K174",
    "type": "Kidney",
    "viability_minutes": 390,
}

RECIPIENT = {
    "id": "PATIENT-A",
    "hospital": "Hospital A",
}


ROUTES = {
    "Route A": {
        "id": "A",
        "travel_time": 36,
        "risk_score": 2,
        "transport_available": True,
    },
    "Route B": {
        "id": "B",
        "travel_time": 48,
        "risk_score": 1,
        "transport_available": True,
    },
    "Route C": {
        "id": "C",
        "travel_time": 62,
        "risk_score": 3,
        "transport_available": True,
    },
}


HOSPITALS = {
    "Hospital A": {
        "capacity": True,
        "operating_room": True,
    },
    "Hospital B": {
        "capacity": True,
        "operating_room": True,
    },
}


# --------------------------------------------------
# ROOT
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "system": "ORVIA",
        "status": "online",
        "message": "ORVIA optimization engine is running",
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "engine": "ORVIA Optimization Engine",
    }


# --------------------------------------------------
# OPTIMIZATION LOGIC
# --------------------------------------------------

def select_best_route(
    transport_failure: bool = False,
    delay: bool = False,
):
    candidates = []

    for name, route in ROUTES.items():

        # Route A is the normal primary route.
        if transport_failure and name == "Route A":
            continue

        travel_time = route["travel_time"]

        # Simulate a major delay.
        if delay and name == "Route B":
            travel_time += 30

        # Route must fit inside organ viability window.
        if travel_time >= ORGAN["viability_minutes"]:
            continue

        # Simple optimization score.
        # Lower is better.
        score = (
            travel_time
            + route["risk_score"] * 10
        )

        candidates.append({
            "name": name,
            "id": route["id"],
            "travel_time": travel_time,
            "risk_score": route["risk_score"],
            "score": score,
        })

    if not candidates:
        return None

    candidates.sort(key=lambda x: x["score"])

    return candidates[0]


# --------------------------------------------------
# SIMULATION
# --------------------------------------------------

@app.post("/simulate")
def simulate(request: SimulationRequest):

    # ------------------------------------------------
    # Determine scenario
    # ------------------------------------------------

    scenario = request.scenario

    # Backwards compatibility with the old frontend.
    if request.transport_failure:
        scenario = "transport"

    if request.hospital_failure:
        scenario = "hospital"

    if request.operating_room_failure:
        scenario = "operating_room"


    # ------------------------------------------------
    # NORMAL PATHWAY
    # ------------------------------------------------

    if scenario == "none":

        return {
            "organ": ORGAN,
            "recipient": RECIPIENT,
            "status": "feasible",
            "scenario": "none",
            "bottleneck": [],
            "recommended_route": "Route A",
            "route_id": "A",
            "destination": "Hospital A",
            "travel_time": 36,
            "risk_score": 2,
            "pathway_score": 82,
            "message": (
                "The current pathway is feasible "
                "within the simulated constraints."
            ),
            "alternatives": [
                {
                    "route": "Route A",
                    "status": "selected",
                    "reason": "Lowest overall pathway cost",
                },
                {
                    "route": "Route B",
                    "status": "feasible",
                    "reason": "Lower risk but longer travel time",
                },
                {
                    "route": "Route C",
                    "status": "feasible",
                    "reason": "Higher travel time and risk",
                },
            ],
        }


    # ------------------------------------------------
    # TRANSPORT FAILURE
    # ------------------------------------------------

    if scenario == "transport":

        selected = select_best_route(
            transport_failure=True
        )

        if selected is None:
            return {
                "organ": ORGAN,
                "recipient": RECIPIENT,
                "status": "no_feasible_pathway",
                "scenario": scenario,
                "bottleneck": ["Transport"],
                "message": (
                    "No feasible transport pathway "
                    "remains within the simulated "
                    "organ viability window."
                ),
            }

        return {
            "organ": ORGAN,
            "recipient": RECIPIENT,
            "status": "replanned",
            "scenario": scenario,
            "bottleneck": ["Transport"],
            "recommended_route": selected["name"],
            "route_id": selected["id"],
            "destination": "Hospital A",
            "travel_time": selected["travel_time"],
            "risk_score": selected["risk_score"],
            "pathway_score": max(
                0,
                100 - selected["score"]
            ),
            "message": (
                "The original transport pathway was "
                "disrupted. ORVIA evaluated the remaining "
                "feasible routes and selected the best "
                "alternative."
            ),
            "alternatives": [
                {
                    "route": "Route A",
                    "status": "unavailable",
                    "reason": "Transport disruption",
                },
                {
                    "route": "Route B",
                    "status": "selected"
                    if selected["name"] == "Route B"
                    else "feasible",
                    "reason": "Best remaining pathway",
                },
                {
                    "route": "Route C",
                    "status": "feasible",
                    "reason": "Higher travel time and risk",
                },
            ],
        }


    # ------------------------------------------------
    # HOSPITAL FAILURE
    # ------------------------------------------------

    if scenario == "hospital":

        return {
            "organ": ORGAN,
            "recipient": {
                "id": "PATIENT-A",
                "hospital": "Hospital B",
            },
            "status": "replanned",
            "scenario": scenario,
            "bottleneck": ["Hospital capacity"],
            "recommended_route": "Route B",
            "route_id": "B",
            "destination": "Hospital B",
            "travel_time": 48,
            "risk_score": 1,
            "pathway_score": 79,
            "message": (
                "Hospital A is unavailable. ORVIA "
                "reassessed destination capacity and "
                "redirected the pathway to Hospital B."
            ),
            "alternatives": [
                {
                    "route": "Hospital A",
                    "status": "unavailable",
                    "reason": "Hospital capacity unavailable",
                },
                {
                    "route": "Hospital B",
                    "status": "selected",
                    "reason": "Capacity available",
                },
            ],
        }


    # ------------------------------------------------
    # OPERATING ROOM FAILURE
    # ------------------------------------------------

    if scenario == "operating_room":

        return {
            "organ": ORGAN,
            "recipient": {
                "id": "PATIENT-A",
                "hospital": "Hospital B",
            },
            "status": "replanned",
            "scenario": scenario,
            "bottleneck": ["Operating room"],
            "recommended_route": "Route B",
            "route_id": "B",
            "destination": "Hospital B",
            "travel_time": 48,
            "risk_score": 1,
            "pathway_score": 77,
            "message": (
                "The planned operating room became "
                "unavailable. ORVIA identified an "
                "alternative hospital with an available "
                "operating room."
            ),
            "alternatives": [
                {
                    "route": "Hospital A",
                    "status": "unavailable",
                    "reason": "Operating room unavailable",
                },
                {
                    "route": "Hospital B",
                    "status": "selected",
                    "reason": "Operating room available",
                },
            ],
        }


    # ------------------------------------------------
    # MAJOR DELAY
    # ------------------------------------------------

    if scenario == "delay":

        selected = select_best_route(
            delay=True
        )

        if selected is None:
            return {
                "organ": ORGAN,
                "recipient": RECIPIENT,
                "status": "no_feasible_pathway",
                "scenario": scenario,
                "bottleneck": ["Time"],
                "message": (
                    "The simulated delay causes the "
                    "available pathways to exceed the "
                    "viability constraint."
                ),
            }

        return {
            "organ": ORGAN,
            "recipient": RECIPIENT,
            "status": "replanned",
            "scenario": scenario,
            "bottleneck": ["Time margin"],
            "recommended_route": selected["name"],
            "route_id": selected["id"],
            "destination": "Hospital A",
            "travel_time": selected["travel_time"],
            "risk_score": selected["risk_score"],
            "pathway_score": max(
                0,
                100 - selected["score"]
            ),
            "message": (
                "A major transport delay reduced the "
                "available time margin. ORVIA reassessed "
                "the feasible pathways."
            ),
            "alternatives": [
                {
                    "route": "Route A",
                    "status": "feasible",
                    "reason": "Shortest baseline travel time",
                },
                {
                    "route": "Route B",
                    "status": "reassessed",
                    "reason": "Delay increases travel time",
                },
                {
                    "route": "Route C",
                    "status": "feasible",
                    "reason": "Higher baseline travel time",
                },
            ],
        }


    # ------------------------------------------------
    # FALLBACK
    # ------------------------------------------------

    return {
        "status": "error",
        "message": "Unknown simulation scenario.",
    }
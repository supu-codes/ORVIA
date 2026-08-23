# ORVIA 🫀

### **Organ Recovery & Viability Intelligence Assistant**

ORVIA is an **agentic decision-support prototype for resilient organ-transplant logistics**.

It evaluates the current transplant situation, considers organ viability, recipient hospitals, transportation routes, and operational disruptions, and determines the **best feasible pathway** for the organ.

When a disruption occurs — such as transport failure, hospital unavailability, road closure, traffic, weather, or recipient unavailability — ORVIA **reassesses the simulated pathway and identifies the best feasible alternative when possible**.

> **⚠️ ORVIA is a simulated decision-support system for demonstration and research purposes. It is not intended for real-world medical or clinical decision-making.**

---

## 🚀 **What ORVIA Does**

ORVIA follows a simple decision cycle:

```text
What is happening?
        ↓
What changed?
        ↓
Why does it matter?
        ↓
What is the best available pathway?
        ↓
Can ORVIA recover from the disruption?
        ↓
Present the updated decision
```

The system evaluates the simulated transplant logistics and provides a **human-readable explanation** of its decision.

---

# 🎯 **Problem**

Organ transplantation is highly time-sensitive.

A transplant pathway can be disrupted by:

* 🚑 Transport failure
* 🏥 Hospital disruption
* 🚨 Operating-room unavailability
* 🚗 Traffic
* 🌧️ Weather
* 🛣️ Road closure
* ⏱️ Delays
* 📡 Communication failure
* 📄 Documentation delays
* 👤 Recipient unavailability

A pathway that was optimal a few minutes ago may no longer be feasible.

ORVIA addresses this problem by **re-evaluating the available pathways when the situation changes**.

---

# 🧠 **How ORVIA Works**

ORVIA receives the current simulated transplant state and evaluates available routes.

For every possible route, the optimization engine considers factors such as:

* Travel time
* Organ viability window
* Hospital availability
* Route availability
* Transport disruptions
* Operational disruptions
* Recipient availability
* Current scenario conditions

The system then ranks feasible pathways and selects the best available option.

### Example

Initially:

```text
Organ
  ↓
Transport
  ↓
Route A
  ↓
Hospital A
  ↓
Recipient
```

If Route A becomes unavailable:

```text
Route A
   ❌
   ↓
ORVIA reassesses
   ↓
Route B
   ↓
Hospital A
   ↓
Recipient
```

The important part is that ORVIA does not simply display a predefined alternative. The simulation engine **re-evaluates the available pathways based on the changed conditions**.

---

# 🏗️ **System Architecture**

> **Architecture diagram:** add the final ORVIA architecture diagram here.

```text
                         ┌─────────────────────────┐
                         │        ORVIA UI         │
                         │     React + Vite        │
                         └────────────┬────────────┘
                                      │
                                      │ HTTP / JSON
                                      ▼
                         ┌─────────────────────────┐
                         │      FastAPI Backend    │
                         │    ORVIA API Server     │
                         └────────────┬────────────┘
                                      │
                                      ▼
                    ┌─────────────────────────────────┐
                    │      ORVIA Optimization Engine  │
                    │                                 │
                    │  • Scenario Processing          │
                    │  • Hospital Evaluation          |
                    │  • Route Evaluation             |
                    │  • Travel-Time Calculation      |
                    │  • Viability Evaluation         |
                    │  • Pathway Scoring              |
                    │  • Decision Generation          |
                    └───────────────┬─────────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │    Simulated Data       │
                       │                         │
                       │ • Organ                 │
                       │ • Recipients            │
                       │ • Hospitals             │
                       │ • Routes                |                                                                                                                                        │ • Scenarios             |
                       └─────────────────────────┘
                                    │
                                    ▼
                         ┌─────────────────────────┐
                         │     Decision Response   │
                         │                         │
                         │ Selected pathway        │
                         │ Travel time             │
                         │ Reason                  │
                         │ Scenario status         │
                         └────────────┬────────────┘
                                      │
                                      ▼
                         ┌─────────────────────────┐
                         │        ORVIA UI         │
                         │                         │
                         │ • Current Plan          │
                         │ • Scenario Lab          │
                         │ • Map                   │
                         │ • Decision Explanation  │
                         │ • System Status         │
                         └─────────────────────────┘
```

---

# 🔄 **Decision Flow**

```text
                 START
                   │
                   ▼
          Load current scenario
                   │
                   ▼
          Check active disruptions
                   │
                   ▼
        Evaluate available hospitals
                   │
                   ▼
          Evaluate available routes
                   │
                   ▼
       Calculate pathway feasibility
                   │
                   ▼
         Score feasible pathways
                   │
                   ▼
        Select best feasible route
                   │
                   ▼
       Generate human explanation
                   │
                   ▼
          Return decision to UI
                   │
                   ▼
          Display updated pathway
```

---

# 🧩 **Main Components**

## **Frontend**

The frontend is built with:

* React
* Vite
* JavaScript
* CSS
* Leaflet
* OpenStreetMap

The frontend provides the interactive command center used to:

* View the current transplant pathway
* View system status
* Simulate disruptions
* Inspect the selected pathway
* View route information
* Understand ORVIA's reasoning
* Visualize the pathway on a map

---

## **Backend**

The backend is built with:

* Python
* FastAPI
* Uvicorn

The backend exposes the simulation API and contains the ORVIA optimization logic.

The main simulation endpoint is:

```text
POST /simulate
```

Example request:

```json
{
  "transport_failure": true,
  "hospital_failure": false,
  "operating_room_failure": false
}
```

The backend evaluates the scenario and returns the resulting pathway and decision information.

---

# 🗺️ **Simulated Pathways**

The current simulation contains example routes such as:

| Route   | Destination | Simulated Travel Time |
| ------- | ----------- | --------------------: |
| Route A | Hospital A  |                36 min |
| Route B | Hospital A  |                48 min |
| Route C | Hospital B  |                62 min |
| Route D | Hospital C  |                78 min |

These values are **simulated demonstration data**, not real-world transplant logistics.

---

# 🧪 **Scenario Lab**

ORVIA can simulate different disruption scenarios.

Examples include:

* Transport failure
* Hospital failure
* Operating room failure
* Delay
* Weather
* Traffic
* Road closure
* Vehicle failure
* Communication failure
* Recipient unavailable
* Documentation delay

A scenario can change the feasibility of the currently selected pathway.

ORVIA then reassesses the available options.

---

# 📁 **Project Structure**

The project is organized into frontend and backend components:

```text
ORVIA/
│
├── backend/
│   ├── main.py
│   └── ...
│
├── src/
│   ├── components/
│   │   ├── MapView.jsx
│   │   └── MapView.css
│   │
│   ├── App.jsx
│   ├── App.css
│   └── ...
│
├── public/
│
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

> The exact file structure may change as the project evolves.

---

# 💻 **Running ORVIA on Another Laptop**

## 1. Install the prerequisites

Before running ORVIA, install:

### Node.js

Install Node.js from the official website:

[Node.js](https://nodejs.org/?utm_source=chatgpt.com)

Verify:

```bash
node --version
npm --version
```

### Python

Install Python from:

[Python](https://www.python.org/?utm_source=chatgpt.com)

Verify:

```bash
python --version
```

---

# 📥 **2. Clone the Repository**

Open a terminal and run:

```bash
git clone https://github.com/supu-codes/ORVIA.git
```

Then enter the project:

```bash
cd ORVIA
```

---

# 🎨 **3. Install Frontend Dependencies**

From the main ORVIA directory:

```bash
npm install
```

This installs all frontend dependencies listed in `package.json`.

---

# ⚙️ **4. Set Up the Backend**

Open a **new terminal**.

First enter the ORVIA project:

```bash
cd ORVIA
```

### **Important: Enter the backend directory**

The backend commands must be executed from the `backend` directory:

```bash
cd backend
```

Install the Python dependencies.

If the project contains a `requirements.txt` file:

```bash
pip install -r requirements.txt
```

If `pip` is not recognized, use:

```bash
python -m pip install -r requirements.txt
```

---

# ▶️ **5. Start the Backend**

Make sure you are inside:

```text
ORVIA/backend
```

Then run:

```bash
uvicorn main:app --reload
```

The backend will normally be available at:

```text
http://127.0.0.1:8000
```

FastAPI documentation can be opened at:

```text
http://127.0.0.1:8000/docs
```

### Important

Do **not** run the Uvicorn command from the main ORVIA directory if `main.py` is inside `backend`.

Use:

```bash
cd backend
uvicorn main:app --reload
```

---

# 🖥️ **6. Start the Frontend**

Open another terminal.

Go to the main ORVIA directory:

```bash
cd ORVIA
```

Then run:

```bash
npm run dev
```

Vite will provide a local address, usually:

```text
http://localhost:5173
```

Open that address in your browser.

---

# 🔌 **Running Both Parts**

You need **two terminals**.

### **Terminal 1 — Backend**

```bash
cd ORVIA
cd backend
uvicorn main:app --reload
```

### **Terminal 2 — Frontend**

```bash
cd ORVIA
npm run dev
```

Then open the frontend URL shown by Vite.

---

# 🧭 **Quick Setup**

For someone setting up ORVIA for the first time:

```bash
git clone https://github.com/supu-codes/ORVIA.git
cd ORVIA
npm install
```

Then open another terminal:

```bash
cd ORVIA
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

And in the first terminal:

```bash
cd ORVIA
npm run dev
```

---

# 🔗 **Application Flow**

```text
Browser
   │
   │
   ▼
React + Vite
   │
   │ POST /simulate
   ▼
FastAPI
   │
   ▼
ORVIA Optimization Engine
   │
   ├── Scenario Analysis
   ├── Hospital Evaluation
   ├── Route Evaluation
   ├── Travel Time
   ├── Pathway Scoring
   └── Decision Generation
   │
   ▼
JSON Response
   │
   ▼
React UI
   │
   ├── Current Plan
   ├── Scenario Status
   ├── ORVIA Decision
   ├── Explanation
   └── Map
```

---

# 🧠 **ORVIA Decision Philosophy**

ORVIA is designed around four questions:

### 1. What is happening?

Identify the current transplant logistics state.

### 2. Why does it matter?

Determine whether the current situation affects the organ's pathway or viability.

### 3. What is ORVIA doing?

Evaluate the available alternatives and select the best feasible pathway.

### 4. Did it work?

Show the resulting pathway and whether the simulated disruption was successfully handled.

This makes the system's decision-making understandable rather than presenting only a final route.

---

# 🛡️ **Safety & Scope**

ORVIA is a **simulation and decision-support prototype** created for demonstration and hackathon purposes.

It uses simulated:

* Organ information
* Hospital information
* Recipient information
* Travel times
* Routes
* Disruption scenarios

It must **not** be used as a clinical system or as a substitute for medical professionals, transplant coordinators, emergency services, or validated medical logistics systems.

---

# 🛠️ **Tech Stack**

| Layer      | Technology    |
| ---------- | ------------- |
| Frontend   | React         |
| Build Tool | Vite          |
| Styling    | CSS           |
| Maps       | Leaflet       |
| Map Data   | OpenStreetMap |
| Backend    | FastAPI       |
| Server     | Uvicorn       |
| Language   | Python        |
| API        | REST / JSON   |

---

# 🌟 **Key Features**

* 🫀 Organ transplant pathway simulation
* 🧠 Dynamic pathway evaluation
* 🚨 Disruption simulation
* 🔄 Automatic pathway reassessment
* 🏥 Hospital availability evaluation
* 🚑 Transport/route evaluation
* ⏱️ Travel-time based decisions
* 🗺️ Interactive map
* 📊 Current pathway visualization
* 💡 Human-readable decision explanations
* ⚡ FastAPI backend
* ⚛️ React-based command center

---

# 👩‍💻 **Development**

To modify the frontend:

```bash
npm run dev
```

To modify the backend:

```bash
cd backend
uvicorn main:app --reload
```

The `--reload` option automatically restarts the FastAPI server when backend files change.

---

# 📌 **Important Commands**

### Clone

```bash
git clone https://github.com/supu-codes/ORVIA.git
```

### Frontend

```bash
cd ORVIA
npm install
npm run dev
```

### Backend

```bash
cd ORVIA
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

---

# 📄 **License**

This project is intended as a prototype and demonstration of agentic decision support for simulated organ-transplant logistics.

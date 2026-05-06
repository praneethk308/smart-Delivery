# Smart Delivery Dispatch System

---

## Team Information

- **Team Name:** Smart `Delivery
- **Year:** 2nd Year CSE
- **All-Female Team:** No

---

## Architecture Overview

Our Smart Delivery Dispatch System is designed to assign delivery agents to incoming orders in near real-time while minimizing delivery time, reducing SLA violations, and maintaining fair workload distribution.

The system uses a graph-based environment where delivery locations are represented as nodes and roads are represented as weighted edges. Dynamic delays are simulated using delay multipliers on edges to imitate traffic or road congestion.

### Dispatch Strategy

The dispatch engine follows a weighted scoring strategy to select the best available delivery agent for every incoming order.

Each agent is scored using:

- Distance from agent to pickup location
- Current workload of the agent
- Order priority
- Estimated delivery completion time
- SLA risk probability

The agent with the best final score is assigned to the order.

### Agent Scoring Logic

The scoring model balances delivery efficiency and fairness.

Example scoring weights:

- Priority Weight → 40%
- Distance Weight → 35%
- Workload Balance Weight → 25%

High-priority orders receive higher preference and are assigned to the fastest suitable agents.

Agents already handling multiple active orders receive lower scores to ensure balanced workload distribution.

### SLA and Capacity Management

The system continuously checks estimated delivery times against SLA deadlines.

Features implemented:

- Priority-aware dispatching
- SLA breach prediction
- Agent workload balancing
- Maximum 2 active orders per agent
- Dynamic delay handling using edge multipliers
- Real-time order assignment simulation

Orders predicted to breach SLA are prioritized during assignment.

### Pipeline Overview

1. Load environment graph from CSV files
2. Load orders and delivery agent data
3. Build weighted graph representing the delivery network
4. Calculate travel costs using distance and delay multipliers
5. Score all available agents for each incoming order
6. Assign the highest-scoring agent
7. Update workloads and assignment metrics
8. Display simulation results on dashboard

### Tech Stack

#### Frontend
- React.js
- Vite
- CSS

#### Backend
- Node.js
- Express.js

#### Data Handling
- CSV-based simulation datasets

### Dashboard Features

- Real-time order assignment simulation
- Agent workload monitoring
- Priority order visualization
- SLA safety tracking
- Delivery time analytics
- Assignment statistics dashboard

### Decision-Making Approach

The project focuses on practical heuristic-based optimization instead of heavy computational models. This ensures fast decision-making suitable for real-time delivery systems.

The design emphasizes:
- Scalability
- Fast assignment decisions
- Simplicity and maintainability
- Fair workload distribution
- SLA-aware routing

---

## Note

This project was built as a simulation-based dispatch optimization system for the Code2Create Round 2 challenge.
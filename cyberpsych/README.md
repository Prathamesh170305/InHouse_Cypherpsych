# CyberPsych — Human Risk Management Platform

> **Neuromesh Lab** | Faculty Mentor: Ms. Deepa Mane  
> Psychometric cybersecurity vulnerability assessment & organizational risk intelligence platform.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CyberPsych                           │
├─────────────────┬──────────────────┬────────────────────────┤
│  React Client   │  Express Server  │  FastAPI Scoring Engine │
│  (Vite + TW)    │  (Node.js)       │  (Python + sklearn)    │
│  :3000          │  :5000           │  :8000                 │
│                 │                  │                        │
│  Landing Page   │  JWT Auth        │  POST /score           │
│  Assessment     │  REST API        │  RandomForest ML Model │
│  Results        │  Rate Limiting   │  Weighted Composite    │
│  Admin Console  │  Input Validation│  Threat Profiling      │
└─────────────────┴──────────────────┴────────────────────────┘
                          │
                  ┌───────────────┐
                  │   MongoDB     │
                  │   :27017      │
                  │               │
                  │  Users        │
                  │  Assessments  │
                  │  Questions    │
                  └───────────────┘
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + Framer Motion |
| Backend | Node.js + Express.js (RESTful API) |
| Database | MongoDB + Mongoose ODM |
| Scoring Engine | Python FastAPI + Pandas + Scikit-Learn |
| Charts | Recharts |
| Auth | JWT (access + refresh tokens) |
| Container | Docker + Docker Compose |

---

## Quick Start (Docker — Recommended)

```bash
# 1. Clone and enter the project
cd cyberpsych

# 2. Copy environment file
cp .env.example .env

# 3. Start all services with one command
docker-compose up --build

# 4. Open http://localhost:3000
```

**Default credentials:**
- Admin: `admin@neuromeshlab.com` / `Admin@123`
- Any seeded user: `Password@123`

---

## Development Setup (Manual)

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB running locally
- npm / pip

### Step 1: Install dependencies
```bash
# Root
npm install

# Server
cd server && npm install

# Client
cd ../client && npm install

# Scoring engine
cd ../scoring-engine
python -m venv .venv
.venv/Scripts/activate   # Windows
# source .venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
```

### Step 2: Configure environment
```bash
# Server env is pre-configured for local development
# client/.env is pre-configured for local development
```

### Step 3: Seed the database
```bash
cd server
npm run seed
```

### Step 4: Start all services
```bash
# Terminal 1 — Scoring Engine
cd scoring-engine
uvicorn app.main:app --reload --port 8000

# Terminal 2 — Express Server
cd server
npm run dev

# Terminal 3 — React Client
cd client
npm run dev
```

Open: http://localhost:3000

---

## Features

### User Portal
- [x] Landing page with animated hero and trust indicators
- [x] JWT authentication (register, login, refresh)
- [x] 30-question psychometric assessment wizard
  - Progress bar and section navigation
  - Likert-scale and scenario-based questions
  - Streak indicator and time estimate
- [x] Results page with gauge dial, radar chart, threat profile
- [x] Assessment history with trend line

### Risk Engine
- [x] 6 dispositional factors (Risk Perception, Awareness, Impulsivity, Security Habits, Compliance, Decision-Making)
- [x] Random Forest ML classifier (trained on 2,000 synthetic samples)
- [x] Weighted composite vulnerability scoring (0–100)
- [x] Threat profile: Phishing, Social Engineering, Insider Threat, Credential Compromise, Policy Violation
- [x] Fallback scoring if Python service is unavailable

### Admin Dashboard
- [x] Organization-wide risk overview
- [x] Risk distribution pie chart
- [x] 30-day score trend line
- [x] Department-wise bar chart + radar
- [x] Searchable/filterable user table with risk scores
- [x] Individual user deep-dive with full history
- [x] CSV export of all assessment data

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/questions` | User | Fetch all questions |
| POST | `/api/assessments` | User | Submit assessment |
| GET | `/api/assessments/my/latest` | User | Latest result |
| GET | `/api/assessments/my/history` | User | Full history |
| GET | `/api/admin/dashboard` | Admin | Org overview |
| GET | `/api/admin/users` | Admin | All users + scores |
| GET | `/api/admin/departments` | Admin | Dept breakdown |
| GET | `/api/admin/high-risk` | Admin | Critical/High users |
| GET | `/api/admin/export?format=csv` | Admin | Export data |

---

## Scoring Methodology

### Factor Weights
| Factor | Weight |
|--------|--------|
| Impulsivity | 22% |
| Risk Perception | 20% |
| Awareness Level | 18% |
| Security Habits | 18% |
| Compliance Behavior | 12% |
| Decision-Making | 10% |

### Risk Thresholds
| Score | Level |
|-------|-------|
| 0–24 | 🟢 Low |
| 25–49 | 🟡 Medium |
| 50–74 | 🟠 High |
| 75–100 | 🔴 Critical |

---

## Seed Data
- 3 Organizations (TechNova Solutions, FinEdge Capital, MediCore Health)
- 5–7 departments per org
- 80–100 seeded users with realistic department-based risk profiles
- Sales/Marketing → Higher risk | IT Security/Engineering → Lower risk
- 200+ assessments with historical data

---

## Project Structure

```
cyberpsych/
├── client/              # React frontend
│   ├── src/
│   │   ├── pages/       # All page components
│   │   │   ├── admin/   # Admin dashboard pages
│   │   │   └── ...      # User-facing pages
│   │   ├── components/  # Reusable components
│   │   ├── context/     # Auth context
│   │   └── utils/       # API client, helpers
│   ├── Dockerfile
│   └── package.json
├── server/              # Express API
│   ├── src/
│   │   ├── controllers/ # Request handlers
│   │   ├── models/      # Mongoose schemas
│   │   ├── routes/      # API routes
│   │   ├── middleware/  # Auth, validation, error handling
│   │   └── config/      # Database config
│   ├── scripts/         # Seed script + question bank
│   ├── Dockerfile
│   └── package.json
├── scoring-engine/      # Python FastAPI service
│   ├── app/
│   │   ├── main.py      # FastAPI app + endpoints
│   │   └── scorer.py    # Scoring algorithm + ML model
│   ├── models/          # Saved ML model files (auto-generated)
│   ├── Dockerfile
│   └── requirements.txt
├── docker-compose.yml
├── .env.example
└── README.md
```

---

*Built for Neuromesh Lab In-House Internship Presentation*

# PersistencX — Neuro-Adaptive Web Intelligence Platform

## 🧠 What Is PersistencX?

PersistencX is an open-source, POPIA-compliant SaaS platform that transforms any website into a **reactive, self-learning entity**. It tracks visitor behavior through kinematic telemetry (mouse velocity, scroll entropy, dwell time, click patterns), classifies users into behavioral phenotypes in real-time, and automatically adapts the website's content and layout to match each visitor's intent.

**The core thesis**: Websites shouldn't just *respond* to screen sizes — they should *react* to human intent.

---

## 🏗️ Architecture — The Four Pillars

### 1. Teleos (Psychometric Sensing)
- Tracks mouse kinematics: velocity, acceleration, trajectory entropy
- Measures dwell time, scroll depth, rage-clicks, dead-clicks
- Tab awareness via visibility API
- All data anonymized at collection (POPIA compliant)

### 2. Chameleon (Execution Engine)  
- Vanilla JS engine injected via `<script>` tag
- Trigger → Condition → Action pipeline
- DOM mutations, CSS variable swaps, webhook firing
- Zero jQuery dependency, <5KB gzipped

### 3. ZenithDeck (Admin Dashboard)
- React-based forensic dashboard
- Real-time entropy waveforms and kinematic traces
- User journey replay (2D timeline + heatmaps)
- Phenotype distribution analytics

### 4. Identity & Arrays (Personalization)
- ML-powered phenotype classification (The Scholar, The Furious, The Window Shopper, etc.)
- Dynamic content slot swapping based on phenotype
- Self-improving: model retrains nightly on new behavioral data
- A/B testing built into the array system

---

## 🔒 POPIA Compliance

PersistencX is built from the ground up for South Africa's POPI Act:

- **Consent First**: No tracking without explicit opt-in consent
- **Data Minimization**: Only behavioral signals collected, no PII
- **Anonymization**: All session data hashed, no IP storage
- **Right to Erasure**: One-click data deletion endpoint
- **Data Portability**: Export all data as JSON
- **Retention Limits**: Auto-purge after configurable period (default 90 days)
- **Information Officer**: Dashboard includes POPIA officer config
- **Cross-border**: Data stays on your chosen server region

---

## 🤖 Self-Improving ML Pipeline

The platform improves the more it's used:

1. **Data Collection** → Anonymized behavioral events stored in SQLite
2. **Feature Engineering** → Kinematic features extracted (velocity, entropy, dwell ratios)
3. **Classification** → scikit-learn Random Forest classifies phenotypes
4. **Feedback Loop** → Conversion events label which phenotype predictions were useful
5. **Nightly Retrain** → Cron job retrains model on accumulated data
6. **Model Versioning** → Each model version saved with accuracy metrics

---

## 🛠️ Tech Stack (100% Freeware)

| Layer | Technology | License |
|-------|-----------|---------|
| Frontend Dashboard | React 18 + Vite | MIT |
| Tracking Script | Vanilla JavaScript | Custom (yours) |
| Backend API | Python Flask | BSD |
| ML Engine | scikit-learn + pandas | BSD |
| Database | SQLite | Public Domain |
| Task Queue | APScheduler | MIT |
| Charts | Recharts | MIT |
| Styling | Tailwind CSS | MIT |
| Deployment | Render / Vercel | Free tier |

---

## 🚀 Quick Start (Localhost)

### Prerequisites
- Node.js 18+ (https://nodejs.org)
- Python 3.10+ (https://python.org)
- Git (https://git-scm.com)

### 1. Clone and Setup

```bash
git clone https://github.com/YOUR_USERNAME/persistencx.git
cd persistencx

# Backend
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python seed_db.py          # Creates SQLite DB with sample data
python app.py              # Starts API on http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
npm run dev                # Starts dashboard on http://localhost:5173
```

### 2. Add Tracking to Any Website

```html
<!-- Add before </body> on any site you want to track -->
<script src="http://localhost:5000/static/teleos.js" 
        data-site-id="YOUR_SITE_ID"
        data-consent="true">
</script>
```

### 3. View Dashboard

Open `http://localhost:5173` — you'll see real-time behavioral data flowing in.

---

## 📦 Deploy for Free

### Option A: Render.com (Recommended — Full Stack Free)

1. Push to GitHub
2. Go to https://render.com → New Web Service
3. **Backend**: Connect repo, set root to `backend/`, start command `gunicorn app:app`
4. **Frontend**: New Static Site, root `frontend/`, build `npm run build`, publish `dist/`
5. Free tier: 750 hours/month, auto-sleep after 15min inactivity

### Option B: Railway.app (Backend) + Vercel (Frontend)

1. **Backend**: https://railway.app → New Project → Deploy from GitHub → set root to `backend/`
2. **Frontend**: https://vercel.com → Import → set root to `frontend/`
3. Update `VITE_API_URL` in frontend `.env` to Railway URL

### Option C: PythonAnywhere (Backend) + Netlify (Frontend)

1. **Backend**: https://pythonanywhere.com → free account → upload backend folder
2. **Frontend**: https://netlify.com → drag-and-drop `frontend/dist/` folder
3. Both have generous free tiers

### Option D: Fly.io (Full Docker Deploy)

```bash
flyctl launch    # Auto-detects Dockerfile
flyctl deploy    # Deploys globally, free tier available
```

---

## 📁 Project Structure

```
persistencx/
├── backend/
│   ├── app.py                 # Flask API entry point
│   ├── requirements.txt       # Python dependencies
│   ├── seed_db.py            # DB initialization + sample data
│   ├── api/
│   │   ├── routes.py         # API endpoints
│   │   ├── popia.py          # POPIA compliance endpoints
│   │   └── webhooks.py       # Webhook dispatch
│   ├── ml/
│   │   ├── classifier.py     # Phenotype classification model
│   │   ├── features.py       # Feature engineering pipeline
│   │   └── retrain.py        # Nightly retrain scheduler
│   ├── db/
│   │   ├── models.py         # SQLite schema
│   │   └── persistencx.db    # Auto-created database
│   └── middleware/
│       └── consent.py        # POPIA consent middleware
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx           # Main app with routing
│       ├── main.jsx          # Entry point
│       ├── index.css         # Global styles
│       ├── components/
│       │   ├── Dashboard.jsx       # Main ZenithDeck dashboard
│       │   ├── EntropyWaveform.jsx # Real-time entropy viz
│       │   ├── PhenotypeCard.jsx   # User phenotype display
│       │   ├── HeatmapGrid.jsx     # Click heatmap
│       │   ├── KinematicTrace.jsx  # Mouse trajectory viz
│       │   ├── ConsentBanner.jsx   # POPIA consent UI
│       │   └── Sidebar.jsx         # Navigation
│       ├── hooks/
│       │   └── useWebSocket.js     # Real-time data hook
│       ├── utils/
│       │   └── api.js              # API client
│       └── pages/
│           ├── Overview.jsx
│           ├── Sessions.jsx
│           ├── Settings.jsx
│           └── POPIAPanel.jsx
├── tracking/
│   └── teleos.js             # The tracking script (inject into any site)
├── Dockerfile
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🧪 What Makes This Different from Hotjar/GA?

| Feature | Hotjar | Google Analytics | PersistencX |
|---------|--------|-----------------|-------------|
| Mouse kinematics | Heatmaps only | No | Full velocity + entropy |
| Real-time phenotyping | No | No | Yes (ML-powered) |
| Auto-adaptation | No | No | Chameleon engine |
| POPIA built-in | Partial | No | Full compliance |
| Self-improving | No | No | Nightly retrain |
| Open source | No | No | Yes |
| WordPress ready | Plugin | Plugin | Script tag |

---

## License

MIT — Use it, sell it, modify it. Your SaaS, your rules.

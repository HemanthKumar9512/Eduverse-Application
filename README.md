# ⚡ EduVerse AI - Real-Time Multi-Agent Production Engine

This directory (`d:\Projects\AntiEduverse\realtime-eduverse`) contains the **Real-Time Production Application** for **EduVerse AI**, engineered with a high-performance **Python FastAPI Multi-Agent NLP Backend** and a **Next.js Real-Time Live Frontend**.

---

## 🔑 WHERE TO PASTE YOUR API KEYS

Paste your API keys inside the backend `.env` file:

📁 **`d:\Projects\AntiEduverse\realtime-eduverse\backend\.env`**

```env
# 1. Google Gemini API Key (Recommended for AI Agents)
GEMINI_API_KEY=your_gemini_api_key_here

# 2. Hugging Face Access Token (Optional for Open-Source Models)
HF_TOKEN=your_huggingface_token_here

# 3. Adzuna Job Search API (Optional for Global Live Jobs)
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key
```

*(The backend automatically loads these keys on startup).*

---

## 🏗️ Technical Architecture Overview

```
realtime-eduverse/
├── backend/                           <-- Python FastAPI Multi-Agent Engine
│   ├── .env                           <-- PASTE YOUR API KEYS HERE
│   ├── main.py                        <-- FastAPI App with REST + Auth + CORS
│   ├── auth.py                        <-- JWT Security & Password Hashing
│   ├── config.py                      <-- Automatic .env Loader & Config Settings
│   ├── database.py                    <-- SQLite Persistent Database (`eduverse.db`)
│   ├── vector_store.py                <-- Cosine Similarity Vector Store
│   ├── services/
│   │   └── llm_service.py             <-- Gemini 1.5/2.0 API & Open-Source LLMs
│   └── agents/                        <-- 10 Autonomous AI Agents
│       ├── digital_twin_agent.py      <-- L1: Digital Twin & Growth Index
│       ├── academic_agent.py          <-- L2: Plagiarism, Mindmaps & Quizzes
│       ├── learning_agent.py          <-- L3: Adaptive Study Pathways
│       ├── career_agent.py            <-- L4: Live Global Job Matcher (London, US, EU)
│       ├── wellness_agent.py          <-- L5: Emotion & Stress Companion
│       ├── tutor_agent.py             <-- L6: Persistent Memory RAG Tutor
│       ├── research_agent.py          <-- L7: Research Paper Gap Analyzer
│       ├── communication_agent.py     <-- L8: SOP, Email & Paper Coach
│       ├── collaboration_agent.py     <-- L9: Live User Database Peer Matcher
│       ├── campus_agent.py            <-- L10: Live PDF Document Upload RAG Engine
│       └── gamification_engine.py     <-- EduGems 💎, Quests & Skill Tree
└── frontend/                          <-- Next.js Real-Time Live Frontend
    ├── src/app/                       <-- Overview Dashboard & Layer Studios
    ├── src/context/AuthContext.tsx    <-- JWT Auth Context
    ├── src/components/                <-- Voice Assistant, Sidebar, Navbar
    └── src/lib/                       <-- API Integration Client (`http://localhost:8000`)
```

---

## ⚡ Quick Start & Execution Commands

### Step 1: Start Backend Server (Terminal 1)

```powershell
cd d:\Projects\AntiEduverse\realtime-eduverse\backend

# Install Python packages
pip install -r requirements.txt

# Run FastAPI server
python -m uvicorn main:app --reload --port 8000
```
- **Backend API**: `http://localhost:8000`
- **Swagger Documentation**: `http://localhost:8000/docs`

---

### Step 2: Start Frontend Server (Terminal 2)

```powershell
cd d:\Projects\AntiEduverse\realtime-eduverse\frontend

# Install dependencies
npm install

# Run development server
npm run dev
```
- **Live User Interface**: `http://localhost:3000`

---

## 🌍 Free Global Deployment

The app is designed to be hosted **for free** on Vercel (frontend) + Render (backend).

### Deploy the Backend on Render (free) — easiest path

1. Push this repo to GitHub (already done).
2. Go to [render.com](https://render.com) → **New → Blueprint** → connect your GitHub repo.
3. Render automatically reads the root **`render.yaml`** and provisions the service with the correct build command, start command, Python **3.11** pin, and health check. Just add your secret env vars (Settings → Environment) and hit **Apply**.
4. Your API URL will be `https://<service-name>.onrender.com/api`.

> **Why Python 3.11 is required:** Render's default is now Python 3.14, which has **no prebuilt wheels** for this project's pinned versions of `pydantic-core`, `numpy`, and `scikit-learn`. Render then tries to compile them from source (Rust/cargo) and the build fails exactly like the log in the issue report. The blueprint pins `PYTHON_VERSION=3.11.9`, and `backend/runtime.txt` enforces the same for manual deploys.

> **If you prefer a manual Web Service** (not the blueprint): set
> - **Root Directory**: `backend`
> - **Runtime**: Python 3
> - **Build Command**: `pip install -r requirements-render.txt`
> - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
> - **Environment**: add `PYTHON_VERSION` = `3.11.9` (or rely on `backend/runtime.txt`)
> - **Instance Type**: Free (region must be **Oregon** — the only region with free instances)

> **Important — persistence on the free tier:** Render's free plan uses an **ephemeral disk**, so the SQLite database (`eduverse.db`) resets on every redeploy. For persistent user data, create a **free Postgres** database (e.g. [Neon](https://neon.tech) or [Supabase](https://supabase.com)) and set `DATABASE_URL=postgresql://user:password@host:5432/dbname`. The backend automatically detects Postgres URLs. `requirements-render.txt` already includes `psycopg2-binary`.

> **Note on embeddings:** `requirements-render.txt` intentionally excludes `sentence-transformers`/PyTorch (~2.5 GB) to stay within the free-tier 512 MB RAM. The vector store automatically falls back to TF-IDF cosine embeddings, so RAG still works. To use dense embeddings, host on a larger plan and install `requirements.txt`.

### Deploy the Frontend on Vercel (free)

1. Go to [vercel.com](https://vercel.com) → **New Project** → import the same GitHub repo.
2. Set **Root Directory**: `frontend`.
3. Add the environment variable:
   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://<service-name>.onrender.com/api` |
4. Deploy — Vercel will run `next build` and serve the app on a global CDN.

> The frontend already reads `NEXT_PUBLIC_API_URL` (`frontend/src/lib/api.ts`); no code changes needed. CORS is fully open on the backend, and the streaming tutor uses SSE which works through both hosts.

### Free-tier caveats to know

- Render free services **sleep after ~15 min of inactivity** and take ~30–60 s to cold-start on the first request.
- Neon/Supabase free Postgres stays online and persists your data across backend redeploys.
- The embedding fallback (TF-IDF) means slightly lower semantic accuracy on free hosting vs. the dense model used locally.

---

## 🔬 Core Real-World System Capabilities

1. **User Sign Up & Login**: Real JWT authentication with password hashing and individual user profiles stored in SQLite database (`eduverse.db`).
2. **Global Career Search**: Fetches active live job postings for London (UK), US, EU, Asia, and Remote.
3. **Campus PDF Document Ingestion**: Upload real university circulars and syllabi directly into the vector database for RAG answering.
4. **Interactive Voice Assistant**: Web Speech API Speech-to-Text (STT) and Text-to-Speech (TTS) audio playback.
5. **Gamification State**: Earn EduGems 💎, level up, complete daily quests, and unlock nodes in the interactive Skill Tree.

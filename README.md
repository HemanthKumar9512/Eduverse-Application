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

## 🔬 Core Real-World System Capabilities

1. **User Sign Up & Login**: Real JWT authentication with password hashing and individual user profiles stored in SQLite database (`eduverse.db`).
2. **Global Career Search**: Fetches active live job postings for London (UK), US, EU, Asia, and Remote.
3. **Campus PDF Document Ingestion**: Upload real university circulars and syllabi directly into the vector database for RAG answering.
4. **Interactive Voice Assistant**: Web Speech API Speech-to-Text (STT) and Text-to-Speech (TTS) audio playback.
5. **Gamification State**: Earn EduGems 💎, level up, complete daily quests, and unlock nodes in the interactive Skill Tree.

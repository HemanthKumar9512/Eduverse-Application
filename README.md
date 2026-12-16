# EduVerse AI — Multi-Agent LLM Learning Platform

A student-learning platform where a FastAPI backend routes each request to one of 10 specialised LLM agents (RAG tutor, document Q&A, career matcher, research-gap analyser and more), with answers streamed to a Next.js frontend.

**Live demo:** [frontend link] · **API docs:** [backend link]/docs
![Demo](docs/demo.gif) <!-- add a 10–20 s screen recording -->

## Why it's interesting
- **Multi-agent routing** — each agent has its own prompt, tools and memory; a router picks the right one.
- **RAG over your own documents** — upload a PDF, it is chunked, embedded and searched by cosine similarity.
- **Runs on a free tier** — falls back from sentence-transformer embeddings to TF-IDF so the backend fits in 512 MB RAM.

## Architecture
```
Next.js UI ──REST/SSE──▶ FastAPI (JWT auth)
                          ├── Router ─▶ 10 agents ─▶ Gemini API
                          ├── RAG: PDF → chunks → embeddings → vector store
                          └── SQLite (dev) / PostgreSQL (prod)
```

## Agents
| Agent | Does |
|---|---|
| Tutor | Answers with retrieved context and conversation memory |
| Campus | Q&A over uploaded PDFs |
| Career | Matches the student profile to live job listings |
| Research | Finds gaps across research papers |
| Academic | Quizzes, mind maps, plagiarism check |
| Learning | Adaptive study path |
| Communication | SOP / email / paper feedback |
| Collaboration | Peer matching |
| Wellness | Stress check-ins |
| Digital twin | Tracks a growth index |

## Results <!-- fill with real measurements -->
| Metric | Value |
|---|---|
| Retrieval hit rate on [N] test questions | [x]% |
| Median response latency | [x] s |

## Run locally
```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # add GEMINI_API_KEY
uvicorn main:app --reload --port 8000

cd ../frontend
npm install && npm run dev  # http://localhost:3000
```

## Deploy
Backend on Render (`render.yaml` blueprint, Python 3.11) · Frontend on Vercel (`NEXT_PUBLIC_API_URL`).

## Tech
Python · FastAPI · Gemini API · RAG · JWT · SQLite / PostgreSQL · Next.js · TypeScript

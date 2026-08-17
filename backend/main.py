import io
import json
import time
import uuid
from typing import Optional, List
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from config import config
from database import (
    init_db, get_db, User, AssignmentSubmission, ResumeAnalysis, ChatHistory,
    DailyQuestModel, WellnessCheck, ActivityLog,
)
from auth import hash_password, verify_password, create_access_token, get_current_user
from agents.digital_twin_agent import DigitalTwinAgent
from agents.academic_agent import AcademicAgent
from agents.learning_agent import LearningAgent
from agents.career_agent import CareerAgent
from agents.wellness_agent import WellnessAgent
from agents.tutor_agent import TutorAgent
from agents.research_agent import ResearchAgent
from agents.communication_agent import CommunicationAgent
from agents.collaboration_agent import CollaborationAgent
from agents.campus_agent import CampusAgent
from agents.gamification_engine import GamificationEngine

app = FastAPI(
    title=config.APP_NAME,
    version=config.VERSION,
    description="Real-Time NLP & Multi-Agent Backend for EduVerse AI",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------- helpers
def log_activity(db, user_id: int, action: str, description: str, meta: dict = None):
    db.add(ActivityLog(user_id=user_id, action=action, description=description, meta_json=json.dumps(meta or {})))
    db.commit()


def sse_event(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@app.on_event("startup")
def startup_event():
    init_db()


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "app_name": config.APP_NAME,
        "version": config.VERSION,
        "gemini_active": bool(config.GEMINI_API_KEY),
        "gemini_model": config.GEMINI_MODEL,
        "nim_active": bool(config.NVIDIA_NIM_API_KEY),
        "nim_model": config.NVIDIA_NIM_MODEL,
        "openai_active": bool(config.OPENAI_API_KEY),
        "adzuna_active": bool(config.ADZUNA_APP_ID and config.ADZUNA_APP_KEY),
        "environment": config.ENVIRONMENT,
    }


# ---------------------------------------------------------------- Auth
class RegisterRequest(BaseModel):
    email: str
    password: str
    full_name: str
    department: Optional[str] = "Computer Science & AI"
    year: Optional[int] = 1
    learning_style: Optional[str] = "Hands-on / Visual"
    career_goal: Optional[str] = "AI Research Scientist & ML Engineer"


class LoginRequest(BaseModel):
    email: str
    password: str


def _user_payload(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "department": user.department,
        "year": user.year,
        "learning_style": user.learning_style,
        "career_goal": user.career_goal,
        "edugems": user.edugems,
        "xp": user.xp,
        "level": user.level,
        "rank_title": user.rank_title,
        "streak_days": user.streak_days,
    }


@app.post("/api/auth/register")
def register(req: RegisterRequest, db=Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists.")

    user = User(
        email=req.email.lower().strip(),
        password_hash=hash_password(req.password),
        full_name=req.full_name,
        department=req.department,
        year=req.year,
        learning_style=req.learning_style,
        career_goal=req.career_goal,
        edugems=0,
        xp=0,
        level=1,
        rank_title="Novice Learner",
        streak_days=1,
        last_login_date=__import__("datetime").date.today().isoformat(),
        growth_index=0.0,
        skills_json=json.dumps({}),
        dna_metrics_json=json.dumps({"analytical": 10, "creativity": 10, "collaboration": 10, "technical": 10, "communication": 10, "resilience": 10}),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    default_quests = [
        DailyQuestModel(user_id=user.id, title="Evaluate an assignment with NLP Academic Agent", description="Upload or paste an assignment for instant AI evaluation", reward_gems=100, reward_xp=150, quest_type="academic"),
        DailyQuestModel(user_id=user.id, title="Analyze your resume against live global jobs", description="Run AI resume analysis against live job profiles", reward_gems=150, reward_xp=200, quest_type="career"),
        DailyQuestModel(user_id=user.id, title="Complete an emotional wellness check-in", description="Chat with your Wellness Companion for a quick mood sync", reward_gems=80, reward_xp=100, quest_type="wellness"),
        DailyQuestModel(user_id=user.id, title="Break down a research paper with AI", description="Use Research Agent to extract gaps & novelty from a paper", reward_gems=200, reward_xp=300, quest_type="research"),
        DailyQuestModel(user_id=user.id, title="Ask your Memory AI Tutor a study question", description="Chat with the RAG tutor and persist a learning memory", reward_gems=120, reward_xp=180, quest_type="tutor"),
    ]
    db.add_all(default_quests)
    db.commit()

    log_activity(db, user.id, "account", f"{user.full_name} joined EduVerse AI.")

    token = create_access_token({"sub": user.email, "id": user.id})
    return {"access_token": token, "token_type": "bearer", "user": _user_payload(user)}


@app.post("/api/auth/login")
def login(req: LoginRequest, db=Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    GamificationEngine.update_streak(user, db)
    token = create_access_token({"sub": user.email, "id": user.id})
    return {"access_token": token, "token_type": "bearer", "user": _user_payload(user)}


@app.get("/api/auth/me")
def get_me(user: User = Depends(get_current_user), db=Depends(get_db)):
    return {**_user_payload(user), "digital_twin": DigitalTwinAgent.get_digital_twin_profile(user, db)}


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    department: Optional[str] = None
    year: Optional[int] = None
    learning_style: Optional[str] = None
    career_goal: Optional[str] = None


@app.put("/api/profile/update")
def update_profile(req: ProfileUpdateRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    if req.full_name:
        user.full_name = req.full_name
    if req.department:
        user.department = req.department
    if req.year:
        user.year = req.year
    if req.learning_style:
        user.learning_style = req.learning_style
    if req.career_goal:
        user.career_goal = req.career_goal
    db.commit()
    db.refresh(user)
    log_activity(db, user.id, "profile", "Updated profile preferences.")
    return _user_payload(user)


# ---------------------------------------------------------------- Layer 1
@app.get("/api/digital-twin")
def get_digital_twin(user: User = Depends(get_current_user), db=Depends(get_db)):
    return DigitalTwinAgent.get_digital_twin_profile(user, db)


@app.get("/api/digital-twin/knowledge-graph")
def get_knowledge_graph(user: User = Depends(get_current_user), db=Depends(get_db)):
    return DigitalTwinAgent.build_knowledge_graph(user, db)


# ---------------------------------------------------------------- Layer 2
class EvaluateAssignmentRequest(BaseModel):
    text: str
    subject: Optional[str] = "Computer Science"


@app.post("/api/academic/evaluate")
def evaluate_assignment(req: EvaluateAssignmentRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    res = AcademicAgent.evaluate_assignment(req.text, req.subject, db_session=db)

    current_skills = json.loads(user.skills_json) if user.skills_json else {}
    subj_name = req.subject or "Computer Science"
    current_skills[subj_name] = min(current_skills.get(subj_name, 50) + 10, 95)
    user.skills_json = json.dumps(current_skills)

    dna = json.loads(user.dna_metrics_json) if user.dna_metrics_json else {}
    dna["technical"] = min(dna.get("technical", 10) + 15, 95)
    dna["analytical"] = min(dna.get("analytical", 10) + 15, 95)
    user.dna_metrics_json = json.dumps(dna)

    sub = AssignmentSubmission(
        user_id=user.id,
        title=f"Submission {int(time.time())}",
        subject=req.subject,
        content=req.text,
        plagiarism_score=res.get("plagiarism_percent", 0.0),
        quality_score=res.get("quality_score", 0.0),
        feedback_json=json.dumps(res),
        mindmap_json=json.dumps(res.get("mindmap", {})),
        quiz_json=json.dumps(res.get("quiz", [])),
    )
    db.add(sub)
    reward = GamificationEngine.reward_gems_and_xp(user, 50, 100)
    db.commit()
    log_activity(db, user.id, "academic", f"Evaluated an assignment on '{req.subject or 'Computer Science'}'.")
    res["reward"] = reward
    return res


# ---------------------------------------------------------------- Layer 3
class LearningPathwayRequest(BaseModel):
    learning_style: Optional[str] = None
    current_skill: str = "Deep Learning & Transformers"


@app.post("/api/learning/pathway")
def get_learning_pathway(req: LearningPathwayRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    style = req.learning_style or user.learning_style
    res = LearningAgent.get_adaptive_pathway(style, req.current_skill)

    current_skills = json.loads(user.skills_json) if user.skills_json else {}
    current_skills[req.current_skill] = min(current_skills.get(req.current_skill, 45) + 5, 95)
    user.skills_json = json.dumps(current_skills)
    db.commit()
    log_activity(db, user.id, "learning", f"Generated an adaptive pathway for '{req.current_skill}'.")
    return res


# ---------------------------------------------------------------- Layer 4
class ResumeAnalysisRequest(BaseModel):
    resume_text: str
    location: Optional[str] = "London, UK"


@app.post("/api/career/analyze-resume")
def analyze_resume(req: ResumeAnalysisRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    location = req.location or "London, UK"
    analysis = CareerAgent.analyze_resume_and_match_jobs(req.resume_text, location=location, user=user)

    extracted_skills = analysis.get("extracted_skills", [])
    current_skills = json.loads(user.skills_json) if user.skills_json else {}
    for s in extracted_skills:
        if s not in current_skills:
            current_skills[s] = 75
    user.skills_json = json.dumps(current_skills)

    rec = ResumeAnalysis(
        user_id=user.id,
        filename="resume_upload.pdf",
        parsed_skills_json=json.dumps(extracted_skills),
        experience_summary=analysis.get("resume_summary", ""),
        matched_jobs_json=json.dumps(analysis.get("matched_jobs", [])),
        readiness_score=float(analysis.get("overall_placement_readiness", "90").rstrip("%") or 90),
    )
    db.add(rec)
    reward = GamificationEngine.reward_gems_and_xp(user, 100, 150)
    db.commit()
    log_activity(db, user.id, "career", f"Matched resume against live jobs in {location}.")
    analysis["reward"] = reward
    return analysis


# ---------------------------------------------------------------- Layer 5
class WellnessCheckinRequest(BaseModel):
    message: str


@app.post("/api/wellness/checkin")
def wellness_checkin(req: WellnessCheckinRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    history = db.query(WellnessCheck).filter(WellnessCheck.user_id == user.id).order_by(WellnessCheck.timestamp.desc()).limit(5).all()
    history_list = [{"message": h.message} for h in history]
    res = WellnessAgent.analyze_sentiment_and_support(req.message, chat_history=history_list)

    dna = json.loads(user.dna_metrics_json) if user.dna_metrics_json else {}
    dna["resilience"] = min(dna.get("resilience", 10) + 10, 95)
    user.dna_metrics_json = json.dumps(dna)

    db.add(WellnessCheck(
        user_id=user.id,
        message=req.message,
        detected_state=res.get("detected_state", "neutral"),
        wellness_score=res.get("wellness_score", 50),
        agent_response=res.get("agent_response", ""),
    ))
    db.add(ChatHistory(user_id=user.id, agent_type="wellness", role="user", content=req.message, sentiment=res.get("detected_state", "neutral")))
    reward = GamificationEngine.reward_gems_and_xp(user, 30, 50)
    db.commit()
    log_activity(db, user.id, "wellness", "Completed an emotional wellness check-in.")
    res["reward"] = reward
    return res


@app.get("/api/wellness/trend")
def wellness_trend(user: User = Depends(get_current_user), db=Depends(get_db)):
    checks = db.query(WellnessCheck).filter(WellnessCheck.user_id == user.id).order_by(WellnessCheck.timestamp.asc()).all()
    return {
        "trend": [
            {
                "timestamp": c.timestamp,
                "score": c.wellness_score,
                "state": c.detected_state,
            } for c in checks
        ]
    }


# ---------------------------------------------------------------- Layer 6
class TutorQueryRequest(BaseModel):
    query: str


@app.post("/api/tutor/chat")
def tutor_chat(req: TutorQueryRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    history = db.query(ChatHistory).filter(
        ChatHistory.user_id == user.id, ChatHistory.agent_type == "tutor"
    ).order_by(ChatHistory.timestamp.asc()).all()
    history_list = [{"role": msg.role, "content": msg.content} for msg in history[-10:]]

    res = TutorAgent.answer_query(req.query, history_list, student_name=user.full_name)

    db.add_all([
        ChatHistory(user_id=user.id, agent_type="tutor", role="user", content=req.query),
        ChatHistory(user_id=user.id, agent_type="tutor", role="assistant", content=res["answer"]),
    ])
    reward = GamificationEngine.reward_gems_and_xp(user, 20, 30)
    db.commit()
    res["reward"] = reward
    return res


@app.post("/api/tutor/chat/stream")
def tutor_chat_stream(req: TutorQueryRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    history = db.query(ChatHistory).filter(
        ChatHistory.user_id == user.id, ChatHistory.agent_type == "tutor"
    ).order_by(ChatHistory.timestamp.asc()).all()
    history_list = [{"role": msg.role, "content": msg.content} for msg in history[-8:]]

    system_instruction = f"""You are the EduVerse AI Personal Tutor for {user.full_name}.
You are an expert AI, Computer Science, and academic professor. Be accurate, thorough and engaging.
Use markdown headings, lists, and fenced code blocks for readability."""
    prompt = TutorAgent.build_prompt(req.query, history_list, user.full_name)

    def event_stream():
        full_answer = ""
        yield sse_event("start", {"role": "assistant", "user": user.full_name})
        try:
            for token in __import__("services.llm_service", fromlist=["LLMService"]).LLMService.stream_text(
                prompt, system_instruction=system_instruction, max_tokens=1400
            ):
                full_answer += token
                yield sse_event("token", {"text": token})
        except Exception as e:
            yield sse_event("error", {"detail": f"Streaming failed: {str(e)[:200]}"})
            return

        followups = ["Can you show a working code implementation for this?", "What are the key formulas behind this?", "How is this applied in production?"]
        try:
            fu_prompt = f'Based on the question "{req.query}", list 3 follow-up study questions. Return a JSON array of 3 strings.'
            fu = __import__("services.llm_service", fromlist=["LLMService"]).LLMService.generate_json(fu_prompt, schema_hint="array")
            if isinstance(fu, list) and len(fu) >= 3:
                followups = [str(x) for x in fu[:3]]
        except Exception:
            pass

        db.add_all([
            ChatHistory(user_id=user.id, agent_type="tutor", role="user", content=req.query),
            ChatHistory(user_id=user.id, agent_type="tutor", role="assistant", content=full_answer),
        ])
        try:
            GamificationEngine.reward_gems_and_xp(user, 20, 30)
            db.commit()
        except Exception:
            db.rollback()
        log_activity(db, user.id, "tutor", "Completed a streaming tutoring session.")
        yield sse_event("done", {
            "followups": followups,
            "memory_recalled": f"Recalled {len(history_list)} previous turns.",
        })

    return StreamingResponse(event_stream(), media_type="text/event-stream")


# ---------------------------------------------------------------- Layer 7
class ResearchPaperRequest(BaseModel):
    paper_title: Optional[str] = "Autonomous Agent Learning Systems"
    paper_text: str


@app.post("/api/research/analyze")
def analyze_paper(req: ResearchPaperRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    res = ResearchAgent.analyze_paper(req.paper_text, req.paper_title or "Uploaded Paper")

    dna = json.loads(user.dna_metrics_json) if user.dna_metrics_json else {}
    dna["creativity"] = min(dna.get("creativity", 10) + 15, 95)
    user.dna_metrics_json = json.dumps(dna)

    reward = GamificationEngine.reward_gems_and_xp(user, 150, 200)
    db.commit()
    log_activity(db, user.id, "research", f"Analyzed research paper '{req.paper_title or 'Uploaded Paper'}'.")
    res["reward"] = reward
    return res


# ---------------------------------------------------------------- Layer 8
class CommunicationPolishRequest(BaseModel):
    text: str
    doc_type: Optional[str] = "Email"
    tone: Optional[str] = "Professional & Persuasive"


@app.post("/api/communication/polish")
def polish_communication(req: CommunicationPolishRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    res = CommunicationAgent.polish_text(req.text, req.doc_type or "Email", req.tone or "Professional")
    reward = GamificationEngine.reward_gems_and_xp(user, 40, 60)
    db.commit()
    log_activity(db, user.id, "communication", f"Polished a {req.doc_type or 'document'}.")
    res["reward"] = reward
    return res


# ---------------------------------------------------------------- Layer 9
class TeammateMatchRequest(BaseModel):
    skills: List[str] = ["Python", "PyTorch", "NLP"]
    project_goal: str = "Build Healthcare AI Hackathon App"


@app.post("/api/collaboration/match")
def match_collaboration(req: TeammateMatchRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    res = CollaborationAgent.match_teammates(req.skills, req.project_goal, db_session=db, current_user_id=user.id)
    reward = GamificationEngine.reward_gems_and_xp(user, 40, 60)
    db.commit()
    log_activity(db, user.id, "collaboration", f"Matched teammates for '{req.project_goal[:60]}'.")
    res["reward"] = reward
    return res


# ---------------------------------------------------------------- Layer 10
class CampusQueryRequest(BaseModel):
    query: str


@app.post("/api/campus/query")
def campus_query(req: CampusQueryRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    res = CampusAgent.query_campus(req.query)
    log_activity(db, user.id, "campus", f"Queried campus RAG: '{req.query[:60]}'.")
    return res


class CampusDocumentIngestRequest(BaseModel):
    title: str
    category: Optional[str] = "Academic Notice"
    content: str


@app.post("/api/campus/upload-document")
def upload_campus_document(req: CampusDocumentIngestRequest, user: User = Depends(get_current_user), db=Depends(get_db)):
    res = CampusAgent.ingest_document(req.title, req.category or "Academic Notice", req.content, user_id=user.id, db_session=db)
    reward = GamificationEngine.reward_gems_and_xp(user, 80, 120)
    db.commit()
    log_activity(db, user.id, "campus", f"Indexed campus document '{req.title}'.")
    res["reward"] = reward
    return res


@app.post("/api/campus/upload-pdf")
async def upload_campus_pdf(
    file: UploadFile = File(...),
    title: Optional[str] = None,
    category: Optional[str] = "Academic Notice",
    user: User = Depends(get_current_user),
    db=Depends(get_db),
):
    try:
        from pypdf import PdfReader
        contents = await file.read()
        reader = PdfReader(io.BytesIO(contents))
        extracted = "\n".join((page.extract_text() or "") for page in reader.pages)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read PDF: {str(e)[:200]}")

    if not extracted.strip():
        raise HTTPException(status_code=400, detail="No extractable text found in this PDF (it may be scanned images only).")

    doc_title = (title or file.filename or "Uploaded PDF").replace(".pdf", "")
    res = CampusAgent.ingest_document(doc_title, category or "Academic Notice", extracted, user_id=user.id, source="pdf-upload", db_session=db)
    reward = GamificationEngine.reward_gems_and_xp(user, 100, 150)
    db.commit()
    log_activity(db, user.id, "campus", f"Indexed PDF document '{doc_title}'.")
    res["pages"] = len(reader.pages) if "reader" in dir() else 0
    res["characters_extracted"] = len(extracted)
    res["reward"] = reward
    return res


# ---------------------------------------------------------------- Gamification
@app.get("/api/gamification/dashboard")
def get_gamification_dashboard(user: User = Depends(get_current_user), db=Depends(get_db)):
    quests = GamificationEngine.get_user_quests(user, db)
    badges = GamificationEngine.get_user_badges(user, db)
    skill_tree = GamificationEngine.get_user_skill_tree(user)
    unlocked_nodes = sum(1 for n in skill_tree if n["unlocked"])

    return {
        "edugems": user.edugems,
        "xp": user.xp,
        "level": user.level,
        "rank_title": user.rank_title,
        "streak_days": user.streak_days,
        "badges": badges,
        "skill_tree": skill_tree,
        "unlocked_nodes": unlocked_nodes,
        "total_nodes": len(skill_tree),
        "daily_quests": quests,
    }


@app.post("/api/gamification/complete-quest/{quest_id}")
def complete_quest(quest_id: int, user: User = Depends(get_current_user), db=Depends(get_db)):
    quest = db.query(DailyQuestModel).filter(DailyQuestModel.id == quest_id, DailyQuestModel.user_id == user.id).first()
    if not quest:
        raise HTTPException(status_code=404, detail="Quest not found")

    if quest.is_completed:
        return {"message": "Quest already completed!", "reward": {"gems_balance": user.edugems, "xp_balance": user.xp, "level": user.level, "rank_title": user.rank_title}}

    quest.is_completed = True
    reward = GamificationEngine.reward_gems_and_xp(user, quest.reward_gems, quest.reward_xp)
    db.commit()
    log_activity(db, user.id, "quest", f"Completed quest: {quest.title}")

    return {
        "message": f"Quest '{quest.title}' completed! +{quest.reward_gems} 💎 and +{quest.reward_xp} XP.",
        "reward": reward,
    }


# ---------------------------------------------------------------- Realtime / Social
@app.get("/api/activity/feed")
def activity_feed(user: User = Depends(get_current_user), db=Depends(get_db)):
    logs = db.query(ActivityLog).filter(ActivityLog.user_id == user.id).order_by(ActivityLog.created_at.desc()).limit(20).all()
    return {
        "feed": [
            {
                "id": l.id,
                "action": l.action,
                "description": l.description,
                "created_at": l.created_at,
            } for l in logs
        ]
    }


@app.get("/api/leaderboard")
def leaderboard(user: User = Depends(get_current_user), db=Depends(get_db)):
    users = db.query(User).order_by(User.growth_index.desc()).limit(10).all()
    return {
        "leaderboard": [
            {
                "rank": i + 1,
                "name": u.full_name,
                "department": u.department,
                "growth_index": u.growth_index,
                "level": u.level,
                "edugems": u.edugems,
                "xp": u.xp,
                "is_current_user": u.id == user.id,
            } for i, u in enumerate(users)
        ]
    }


# ---------------------------------------------------------------- Redeem Store
STORE_ITEMS = [
    {"id": "store-1", "title": "AI Mentor 1:1 Session", "icon": "🧠", "description": "A private 30-minute session with an AI research mentor to unblock your project.", "cost": 500, "category": "Career"},
    {"id": "store-2", "title": "Coffee with the Dean", "icon": "☕", "description": "Casual chat with the Dean to discuss academics, leadership, and opportunities.", "cost": 300, "category": "Networking"},
    {"id": "store-3", "title": "Resume Review by Career Coach", "icon": "📄", "description": "Detailed expert review and ATS optimization of your resume or CV.", "cost": 250, "category": "Career"},
    {"id": "store-4", "title": "Premium Course Voucher", "icon": "🎓", "description": "Unlock any one premium certification course on the EduVerse platform.", "cost": 800, "category": "Learning"},
    {"id": "store-5", "title": "Exam Prep Crash Kit", "icon": "📚", "description": "Curated notes, previous papers, and a personalized revision schedule.", "cost": 350, "category": "Learning"},
    {"id": "store-6", "title": "Hackathon Registration Waiver", "icon": "🏆", "description": "Free entry for your team to the next university hackathon event.", "cost": 400, "category": "Events"},
    {"id": "store-7", "title": "Certification Practice Tests", "icon": "🧪", "description": "Mock exams with analytics for your target professional certification.", "cost": 600, "category": "Learning"},
    {"id": "store-8", "title": "Campus AI Merch Pack", "icon": "🎁", "description": "EduVerse hoodie, sticker pack, and notebook — the collectible starter kit.", "cost": 200, "category": "Merch"},
]


@app.get("/api/store/items")
def store_items(user: User = Depends(get_current_user)):
    return {
        "balance": user.edugems,
        "items": STORE_ITEMS,
    }


@app.post("/api/store/redeem/{item_id}")
def redeem_item(item_id: str, user: User = Depends(get_current_user), db=Depends(get_db)):
    item = next((i for i in STORE_ITEMS if i["id"] == item_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Reward item not found.")

    if user.edugems < item["cost"]:
        raise HTTPException(
            status_code=400,
            detail=f"Not enough EduGems. You need {item['cost']} 💎 but have {user.edugems} 💎.",
        )

    user.edugems -= item["cost"]
    db.commit()
    log_activity(db, user.id, "store", f"Redeemed '{item['title']}' for {item['cost']} EduGems.")

    return {
        "ok": True,
        "message": f"Redeemed '{item['title']}' for {item['cost']} 💎. You now have {user.edugems} 💎.",
        "balance": user.edugems,
        "item": item,
        "user": _user_payload(user),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host=config.HOST, port=config.PORT, reload=False)

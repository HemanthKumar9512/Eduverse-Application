import json
import time
from sqlalchemy import create_engine, Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from config import config

connect_args = {"check_same_thread": False} if config.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(config.DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, default="New Student")
    department = Column(String, default="Computer Science & AI")
    year = Column(Integer, default=1)
    learning_style = Column(String, default="Hands-on / Visual")
    career_goal = Column(String, default="AI Research Scientist & ML Engineer")
    growth_index = Column(Float, default=0.0)
    edugems = Column(Integer, default=0)
    xp = Column(Integer, default=0)
    level = Column(Integer, default=1)
    rank_title = Column(String, default="Novice Learner")
    streak_days = Column(Integer, default=0)
    last_login_date = Column(String, default="")
    skills_json = Column(Text, default=json.dumps({}))
    dna_metrics_json = Column(Text, default=json.dumps({
        "analytical": 0,
        "creativity": 0,
        "collaboration": 0,
        "technical": 0,
        "communication": 0,
        "resilience": 0
    }))
    created_at = Column(Float, default=time.time)


class AssignmentSubmission(Base):
    __tablename__ = "assignment_submissions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    title = Column(String)
    subject = Column(String)
    content = Column(Text)
    plagiarism_score = Column(Float, default=0.0)
    quality_score = Column(Float, default=0.0)
    feedback_json = Column(Text, default="{}")
    mindmap_json = Column(Text, default="{}")
    quiz_json = Column(Text, default="[]")
    created_at = Column(Float, default=time.time)


class ResumeAnalysis(Base):
    __tablename__ = "resume_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    filename = Column(String)
    parsed_skills_json = Column(Text, default="[]")
    experience_summary = Column(Text)
    matched_jobs_json = Column(Text, default="[]")
    readiness_score = Column(Float, default=0.0)
    created_at = Column(Float, default=time.time)


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    agent_type = Column(String, index=True)
    role = Column(String)
    content = Column(Text)
    sentiment = Column(String, default="neutral")
    timestamp = Column(Float, default=time.time)


class DailyQuestModel(Base):
    __tablename__ = "daily_quests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    title = Column(String)
    description = Column(String)
    reward_gems = Column(Integer, default=50)
    reward_xp = Column(Integer, default=100)
    is_completed = Column(Boolean, default=False)
    quest_type = Column(String)
    created_at = Column(Float, default=time.time)


class RagDocument(Base):
    """Persistent RAG corpus: chunked documents with dense embeddings."""
    __tablename__ = "rag_documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    title = Column(String)
    category = Column(String, default="Academic Notice")
    chunk_index = Column(Integer, default=0)
    content = Column(Text)
    embedding_json = Column(Text, default="[]")  # list[float]
    source = Column(String, default="manual")
    created_at = Column(Float, default=time.time)


class WellnessCheck(Base):
    """Historical wellness / sentiment trend log."""
    __tablename__ = "wellness_checks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    message = Column(Text)
    detected_state = Column(String)
    wellness_score = Column(Float, default=50.0)
    agent_response = Column(Text)
    timestamp = Column(Float, default=time.time)


class ActivityLog(Base):
    """Real-time activity feed for a student."""
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String)
    description = Column(String)
    meta_json = Column(Text, default="{}")
    created_at = Column(Float, default=time.time)


def init_db():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        from auth import hash_password

        # Seed default demo user starting cleanly at Level 1, 0 Gems, 0 XP
        user = db.query(User).filter(User.email == "alex.johnson@eduverse.edu").first()
        if not user:
            user = User(
                email="alex.johnson@eduverse.edu",
                password_hash=hash_password("password123"),
                full_name="Alex Johnson",
                department="Computer Science & AI",
                year=1,
                learning_style="Hands-on / Visual",
                career_goal="Senior AI Research Scientist & ML Engineer",
                growth_index=0.0,
                edugems=0,
                xp=0,
                level=1,
                rank_title="Novice Learner",
                streak_days=0,
                skills_json=json.dumps({}),
                dna_metrics_json=json.dumps({
                    "analytical": 0,
                    "creativity": 0,
                    "collaboration": 0,
                    "technical": 0,
                    "communication": 0,
                    "resilience": 0
                })
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            # Migration: legacy SHA-256 hashes don't start with '$2'; re-hash for demo user
            if not user.password_hash.startswith("$2"):
                user.password_hash = hash_password("password123")
                db.commit()

        quests_count = db.query(DailyQuestModel).filter(DailyQuestModel.user_id == user.id).count()
        if quests_count == 0:
            default_quests = [
                DailyQuestModel(user_id=user.id, title="Evaluate an assignment with NLP Academic Agent", description="Upload or paste an assignment for instant AI evaluation", reward_gems=100, reward_xp=150, quest_type="academic"),
                DailyQuestModel(user_id=user.id, title="Analyze your resume against live global jobs", description="Run AI resume analysis against live job profiles", reward_gems=150, reward_xp=200, quest_type="career"),
                DailyQuestModel(user_id=user.id, title="Complete an emotional wellness check-in", description="Chat with your Wellness Companion for a quick mood sync", reward_gems=80, reward_xp=100, quest_type="wellness"),
                DailyQuestModel(user_id=user.id, title="Break down a research paper with AI", description="Use Research Agent to extract gaps & novelty from a paper", reward_gems=200, reward_xp=300, quest_type="research"),
                DailyQuestModel(user_id=user.id, title="Ask your Memory AI Tutor a study question", description="Chat with the RAG tutor and persist a learning memory", reward_gems=120, reward_xp=180, quest_type="tutor"),
            ]
            db.add_all(default_quests)
            db.commit()

        # Seed default campus RAG documents if the vector index is empty
        from vector_store import seed_default_documents
        seed_default_documents(db)
    finally:
        db.close()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

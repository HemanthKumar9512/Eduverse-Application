import json
import time
from datetime import datetime, date
from database import User, AssignmentSubmission, ResumeAnalysis, ChatHistory, WellnessCheck, DailyQuestModel


class GamificationEngine:
    """
    Gamification Engine: EduGems, XP, dynamic Skill Tree (built from the user's
    real verified skills), badges, and quests. Everything starts at 0 for new users.
    """

    RANK_TITLES = {
        1: "Novice Learner",
        2: "Active Explorer",
        3: "Skill Craftsman",
        4: "Skill Craftsman",
        5: "AI Innovator",
        6: "AI Innovator",
        7: "System Architect",
        8: "System Architect",
        9: "Master AI Researcher",
        10: "Legendary AI Pioneer",
    }

    SKILL_TREE_BASE = [
        {"id": "node-1", "name": "Foundational Python", "level": 1, "unlocked": True, "parent": None},
        {"id": "node-2", "name": "Data Structures & Algorithms", "level": 2, "unlocked": False, "parent": "node-1"},
        {"id": "node-3", "name": "Machine Learning Core", "level": 3, "unlocked": False, "parent": "node-2"},
        {"id": "node-4", "name": "Deep Learning & PyTorch", "level": 4, "unlocked": False, "parent": "node-3"},
        {"id": "node-5", "name": "NLP & Transformers", "level": 5, "unlocked": False, "parent": "node-4"},
        {"id": "node-6", "name": "Autonomous AI Agents", "level": 6, "unlocked": False, "parent": "node-5"},
        {"id": "node-7", "name": "Vector RAG Systems", "level": 7, "unlocked": False, "parent": "node-6"},
        {"id": "node-8", "name": "Generative AI Production", "level": 8, "unlocked": False, "parent": "node-7"},
    ]

    # Map a user's real skills onto the tree so it reflects actual profile data
    SKILL_TO_NODE = {
        "python": "node-1",
        "data structures": "node-2",
        "algorithms": "node-2",
        "machine learning": "node-3",
        "ml": "node-3",
        "deep learning": "node-4",
        "pytorch": "node-4",
        "tensorflow": "node-4",
        "nlp": "node-5",
        "transformers": "node-5",
        "agents": "node-6",
        "rag": "node-7",
        "vector": "node-7",
        "genai": "node-8",
        "generative ai": "node-8",
        "llm": "node-8",
    }

    @staticmethod
    def get_user_skill_tree(user: User) -> list:
        skills = json.loads(user.skills_json) if user.skills_json else {}
        user_skill_keys = {str(k).lower().strip() for k in skills.keys()}
        user_skill_keys |= {str(k).lower().strip() for k in skills.keys()}

        nodes = []
        unlocked_ids = {"node-1"}
        for skill_name in user_skill_keys:
            for token, node_id in GamificationEngine.SKILL_TO_NODE.items():
                if token in skill_name or skill_name in token:
                    unlocked_ids.add(node_id)

        for node in GamificationEngine.SKILL_TREE_BASE:
            # Node unlocks if user level is high enough OR the skill is actually present
            unlocked = node["id"] in unlocked_ids or user.level >= node["level"]
            # Enforce prerequisite chaining
            if node.get("parent"):
                parent_unlocked = any(n["id"] == node["parent"] and n["unlocked"] for n in nodes)
                unlocked = unlocked and parent_unlocked
            nodes.append({**node, "unlocked": unlocked})

        return nodes

    @staticmethod
    def get_user_badges(user: User, db_session) -> list:
        assignments = db_session.query(AssignmentSubmission).filter(AssignmentSubmission.user_id == user.id).count() if db_session else 0
        resumes = db_session.query(ResumeAnalysis).filter(ResumeAnalysis.user_id == user.id).count() if db_session else 0
        chats = db_session.query(ChatHistory).filter(ChatHistory.user_id == user.id, ChatHistory.agent_type == "tutor").count() if db_session else 0
        wellness = db_session.query(WellnessCheck).filter(WellnessCheck.user_id == user.id).count() if db_session else 0
        skills = json.loads(user.skills_json) if user.skills_json else {}

        return [
            {"id": "badge-1", "title": "First Step Learner", "icon": "🌱", "unlocked": user.xp > 0, "description": "Earned your first XP on the platform"},
            {"id": "badge-2", "title": "Academic Evaluator", "icon": "🎓", "unlocked": assignments >= 1, "description": "Submitted an assignment for NLP grading"},
            {"id": "badge-3", "title": "Career Strategist", "icon": "💼", "unlocked": resumes >= 1, "description": "Ran AI resume analysis against live global jobs"},
            {"id": "badge-4", "title": "Interactive Scholar", "icon": "💬", "unlocked": chats >= 5, "description": "Completed 5 tutoring sessions with the Memory Tutor"},
            {"id": "badge-5", "title": "Wellness Champion", "icon": "🧠", "unlocked": wellness >= 3, "description": "Performed 3 emotional wellness check-ins"},
            {"id": "badge-6", "title": "Skill Collector", "icon": "🎯", "unlocked": len(skills) >= 5, "description": "Built a profile with 5+ verified skills"},
            {"id": "badge-7", "title": "Hackathon Innovator", "icon": "🏆", "unlocked": user.level >= 5, "description": "Reached Level 5 mastery"},
            {"id": "badge-8", "title": "AI Pioneer", "icon": "🚀", "unlocked": user.level >= 9, "description": "Reached Level 9 - Legendary AI Pioneer"},
        ]

    @staticmethod
    def reward_gems_and_xp(user: User, gems_delta: int, xp_delta: int) -> dict:
        user.edugems += gems_delta
        user.xp += xp_delta

        new_level = (user.xp // 500) + 1
        level_up = new_level != user.level
        if level_up:
            user.level = new_level
            user.rank_title = GamificationEngine.RANK_TITLES.get(min(new_level, 10), "Legendary AI Pioneer")

        return {
            "gems_balance": user.edugems,
            "xp_balance": user.xp,
            "level": user.level,
            "rank_title": user.rank_title,
            "gems_awarded": gems_delta,
            "xp_awarded": xp_delta,
            "level_up": level_up,
        }

    @staticmethod
    def update_streak(user: User, db_session) -> dict:
        today = date.today().isoformat()
        if user.last_login_date == today:
            return {"streak_days": user.streak_days, "updated": False}

        yesterday = (date.today() - __import__("datetime").timedelta(days=1)).isoformat()
        if user.last_login_date == yesterday:
            user.streak_days += 1
        else:
            user.streak_days = 1
        user.last_login_date = today
        db_session.commit()
        return {"streak_days": user.streak_days, "updated": True}

    @staticmethod
    def get_user_quests(user: User, db_session) -> list:
        quests = db_session.query(DailyQuestModel).filter(DailyQuestModel.user_id == user.id).order_by(DailyQuestModel.id.asc()).all()
        return [
            {
                "id": q.id,
                "title": q.title,
                "description": q.description,
                "reward_gems": q.reward_gems,
                "reward_xp": q.reward_xp,
                "is_completed": q.is_completed,
                "quest_type": q.quest_type,
            } for q in quests
        ]

import json
from database import User, AssignmentSubmission, WellnessCheck
from services.llm_service import LLMService


class DigitalTwinAgent:
    """
    Layer 1: AI Student Digital Twin (Core Brain)
    Dynamic growth index, EduDNA fingerprint, evolution timeline, and curiosity
    areas derived from the student's real database activity.
    """

    @staticmethod
    def get_digital_twin_profile(user: User, db_session) -> dict:
        skills = json.loads(user.skills_json) if user.skills_json else {}
        dna_metrics = json.loads(user.dna_metrics_json) if user.dna_metrics_json else {
            "analytical": 0, "creativity": 0, "collaboration": 0, "technical": 0, "communication": 0, "resilience": 0
        }

        # Activity-derived growth index
        submissions_count = db_session.query(AssignmentSubmission).filter(AssignmentSubmission.user_id == user.id).count() if db_session else 0
        wellness_count = db_session.query(WellnessCheck).filter(WellnessCheck.user_id == user.id).count() if db_session else 0

        if not skills and user.xp == 0:
            growth_index = 0.0
        else:
            avg_skill = sum(skills.values()) / max(len(skills), 1) if skills else 10.0
            growth_index = round(
                0.35 * avg_skill
                + (user.level * 3.5)
                + (user.edugems / 60)
                + min(submissions_count * 0.8, 8.0)
                + min(wellness_count * 0.5, 4.0),
                1,
            )
            growth_index = min(max(growth_index, 0.0), 99.9)

        user.growth_index = growth_index
        db_session.commit()

        # Curiosity areas derived from actual skills + career goal
        curiosity_areas = DigitalTwinAgent._derive_curiosity_areas(skills, user)

        # Evolution timeline via LLM when skills exist
        if skills:
            prompt = f"""Student profile:
Name: {user.full_name}
Major: {user.department}
Career Goal: {user.career_goal}
Current Skills: {list(skills.keys())}

Return EXACTLY this JSON schema (array of 3 objects):
[
  {{"timeline": "1 Month", "expected_skill": "skill target", "readiness": "60%"}},
  {{"timeline": "6 Months", "expected_skill": "skill target", "readiness": "75%"}},
  {{"timeline": "1 Year", "expected_skill": "skill target", "readiness": "90%"}}
]"""
            timeline = LLMService.generate_json(prompt, schema_hint="array")
        else:
            timeline = [
                {"timeline": "1 Month", "expected_skill": f"Foundational {user.department} Skills", "readiness": "10%"},
                {"timeline": "6 Months", "expected_skill": "Intermediate AI & System Architecture", "readiness": "40%"},
                {"timeline": "1 Year (Graduation)", "expected_skill": user.career_goal, "readiness": "85%"},
            ]

        if not isinstance(timeline, list) or len(timeline) == 0:
            timeline = [
                {"timeline": "1 Month", "expected_skill": "Foundational Coding & System Basics", "readiness": "20%"},
                {"timeline": "6 Months", "expected_skill": f"{user.department} Systems Architect", "readiness": "60%"},
                {"timeline": "1 Year (Graduation)", "expected_skill": user.career_goal, "readiness": "90%"},
            ]

        return {
            "student_id": f"STU-2026-{user.id:04d}",
            "name": user.full_name,
            "email": user.email,
            "department": user.department,
            "year": user.year,
            "career_goal": user.career_goal,
            "growth_index": growth_index,
            "learning_style": user.learning_style,
            "level": user.level,
            "rank_title": user.rank_title,
            "edugems": user.edugems,
            "xp": user.xp,
            "streak_days": user.streak_days,
            "skills": skills,
            "dna_metrics": dna_metrics,
            "evolution_timeline": timeline,
            "curiosity_areas": curiosity_areas,
            "activity_metrics": {
                "assignments_evaluated": submissions_count,
                "wellness_checkins": wellness_count,
            },
        }

    @staticmethod
    def _derive_curiosity_areas(skills: dict, user: User) -> list:
        areas = set()
        for skill in skills.keys():
            lower = skill.lower()
            if any(t in lower for t in ["nlp", "llm", "language", "transformer"]):
                areas.update(["Large Language Models", "Retrieval-Augmented Generation"])
            if any(t in lower for t in ["python", "code", "programming"]):
                areas.add("Software Engineering & System Design")
            if any(t in lower for t in ["ml", "machine", "deep", "neural"]):
                areas.update(["Applied Machine Learning", "Model Optimization"])
            if any(t in lower for t in ["vision", "image", "cv"]):
                areas.add("Computer Vision")
            if any(t in lower for t in ["data", "analytics", "sql"]):
                areas.add("Data Engineering & Analytics")
        if not areas:
            areas.add(f"{user.department} Foundations")
        areas.add("Autonomous AI Agents")
        return list(areas)[:5]

    @staticmethod
    def build_knowledge_graph(user: User, db_session) -> dict:
        """Builds a semantic skill-relationship graph from the user's real skills."""
        skills = json.loads(user.skills_json) if user.skills_json else {}
        nodes = [{"id": k, "label": k, "proficiency": v} for k, v in skills.items()]
        edges = []

        ordered = list(skills.keys())
        for i in range(len(ordered)):
            for j in range(i + 1, len(ordered)):
                # Simple co-occurrence edge; refined later with embeddings
                edges.append({"source": ordered[i], "target": ordered[j], "strength": "co-listed"})

        if not nodes:
            nodes = [{"id": user.career_goal, "label": user.career_goal, "proficiency": 40}]
            edges = []

        return {
            "student_id": user.id,
            "nodes": nodes,
            "edges": edges,
            "generated_at": json.dumps({"ts": "now"}),
        }

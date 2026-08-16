from services.llm_service import LLMService


class LearningAgent:
    """
    Layer 3: NLP Learning Intelligence
    Identifies learning style and builds personalized adaptive study pathways.
    """

    STYLE_FORMATS = {
        "Hands-on / Visual": "Interactive code sandboxes + visual architecture diagrams",
        "Code-First / Sandbox": "Live coding labs, Jupyter notebooks, and pair-programming drills",
        "Reading & Research Paper": "Curated papers, annotated readings, and literature walkthroughs",
        "Socratic Discussion": "Guided Q&A sessions, debate prompts, and spaced recall questions",
    }

    @staticmethod
    def get_adaptive_pathway(learning_style: str, current_skill: str) -> dict:
        recommended_format = LearningAgent.STYLE_FORMATS.get(learning_style, "Interactive notebooks + diagrams")

        prompt = f"""Create an adaptive learning pathway for a student with learning style '{learning_style}'
who wants to master '{current_skill}'.

Return EXACTLY this JSON schema:
{{
  "learning_style": "{learning_style}",
  "recommended_format": "short format description",
  "modules": [
    {{"title": "Module 1", "duration": "45 mins", "type": "lesson type", "status": "Ready"}},
    {{"title": "Module 2", "duration": "60 mins", "type": "lesson type", "status": "Locked"}}
  ],
  "prerequisites": ["skill 1", "skill 2"],
  "personalized_tips": ["tip 1", "tip 2", "tip 3"],
  "weekly_goal": "a measurable weekly goal"
}}
Modules should progress from foundations to project work. Return 4 modules."""
        res = LLMService.generate_json(prompt)

        if not isinstance(res, dict) or not res.get("modules"):
            res = {
                "learning_style": learning_style,
                "recommended_format": recommended_format,
                "modules": [
                    {"title": f"Foundations of {current_skill}", "duration": "45 mins", "type": "Visual Diagram & Code", "status": "Ready"},
                    {"title": f"Hands-on Mini Project in {current_skill}", "duration": "90 mins", "type": "Hands-on Coding", "status": "Locked"},
                    {"title": f"Deep Dive: {current_skill} internals", "duration": "60 mins", "type": "Deep Dive", "status": "Locked"},
                    {"title": f"Optimize & Benchmark your {current_skill} project", "duration": "60 mins", "type": "Project Review", "status": "Locked"},
                ],
                "prerequisites": ["Basic programming", "Data structures fundamentals"],
                "personalized_tips": [
                    "Start by exploring an interactive sandbox for immediate feedback.",
                    "Follow each lesson with a small self-built example to reinforce the concept.",
                ],
                "weekly_goal": f"Complete the first two modules and ship a small {current_skill} prototype.",
            }

        res.setdefault("recommended_format", recommended_format)
        return res

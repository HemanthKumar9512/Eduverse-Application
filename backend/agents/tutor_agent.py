from services.llm_service import LLMService


class TutorAgent:
    """
    Layer 6: NLP Conversation Intelligence
    Conversational AI Tutor with persistent interaction memory and streamable answers.
    """

    @staticmethod
    def build_prompt(user_query: str, chat_history: list = None, student_name: str = "Student") -> str:
        history_context = ""
        if chat_history:
            recent = chat_history[-6:]
            history_context = "PREVIOUS CONVERSATION HISTORY:\n" + "\n".join(
                [f"{msg['role']}: {msg['content']}" for msg in recent]
            ) + "\n\n"
        return (
            f"{history_context}STUDENT QUESTION: {user_query}\n\n"
            f"Answer for {student_name} with clear structure: definition first, then a working example or "
            "formula, then a practical tip. Use headings and short code blocks where relevant."
        )

    @staticmethod
    def answer_query(user_query: str, chat_history: list = None, student_name: str = "Student") -> dict:
        system_instruction = f"""You are the EduVerse AI Personal Tutor for {student_name}.
You are an expert AI, Computer Science, and academic professor. Be accurate, thorough and engaging.
Use markdown headings, lists, and fenced code blocks for readability."""
        prompt = TutorAgent.build_prompt(user_query, chat_history, student_name)
        response_text = LLMService.generate_text(prompt, system_instruction=system_instruction, max_tokens=1400)

        prompt_followup = (
            f'Based on the student question "{user_query}", list 3 natural, specific follow-up study '
            'questions. Return EXACTLY this JSON schema (array of 3 strings): ["Q1", "Q2", "Q3"]'
        )
        followups = LLMService.generate_json(prompt_followup, schema_hint="array")
        if not isinstance(followups, list) or len(followups) == 0:
            followups = [
                f"Can you show a working code implementation for {user_query[:40]}?",
                "What are the key mathematical formulas or algorithms behind this?",
                "How is this applied in real-world production environments?",
            ]

        return {
            "answer": response_text,
            "suggested_followups": followups[:3],
            "memory_recalled": f"Recalled {len(chat_history) if chat_history else 0} previous turns from persistent memory.",
        }

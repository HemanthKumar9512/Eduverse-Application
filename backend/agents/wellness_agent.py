from services.llm_service import LLMService

STRESS_WORDS = ["overwhelmed", "stuck", "tired", "anxious", "can't focus", "cannot focus", "exhausted", "frustrated", "burnout", "stress", "depressed", "hopeless"]
POSITIVE_WORDS = ["excited", "happy", "accomplished", "ready", "built", "great", "awesome", "focused", "proud", "motivated", "grateful", "confident"]


class WellnessAgent:
    """
    Layer 5: NLP Emotional Wellness Companion
    LLM-driven sentiment & cognitive-load analysis with keyword fallback and
    longitudinal trend tracking (does NOT diagnose medical conditions).
    """

    @staticmethod
    def analyze_sentiment_and_support(message: str, chat_history: list = None) -> dict:
        lower_msg = message.lower()
        stress_count = sum(1 for w in STRESS_WORDS if w in lower_msg)
        positive_count = sum(1 for w in POSITIVE_WORDS if w in lower_msg)

        history_context = ""
        if chat_history:
            history_context = "\n".join([f"- {h['message'][:160]}" for h in chat_history[-5:]])
            history_context = "RECENT WELLNESS HISTORY:\n" + history_context

        # 1. LLM-driven emotional detection with strict JSON
        prompt = f"""Analyze the student's message for emotional tone and cognitive load.
STUDENT MESSAGE: "{message}"
{history_context}

Return EXACTLY this JSON schema:
{{
  "detected_state": "one of: High Energy & Motivation | Balanced Focus | Slight Fatigue | High Stress / Burnout Risk",
  "wellness_score": 0,
  "productivity_tip": "one actionable productivity tip",
  "coaching_note": "one short motivational coaching sentence",
  "break_recommended": true,
  "needs_support": false
}}
wellness_score is 0-100. Do NOT diagnose any medical condition."""
        res = LLMService.generate_json(prompt, system_instruction="You are an empathetic, supportive AI academic mentor. Never diagnose medical or mental-health conditions.")

        detected = res.get("detected_state") if isinstance(res.get("detected_state"), str) and res.get("detected_state") else None

        # 2. Keyword fallback when LLM unavailable / empty
        if not detected:
            if stress_count > positive_count and stress_count >= 2:
                detected = "High Stress / Burnout Risk"
            elif stress_count > positive_count:
                detected = "Slight Fatigue"
            elif positive_count > stress_count:
                detected = "High Energy & Motivation"
            else:
                detected = "Balanced Focus"

        try:
            wellness_score = float(res.get("wellness_score") or 0)
            wellness_score = max(0.0, min(100.0, wellness_score))
        except (TypeError, ValueError):
            wellness_score = round(85.0 - (stress_count * 6.0) + (positive_count * 3.0), 1)
            wellness_score = max(10.0, min(98.0, wellness_score))

        tip = str(res.get("productivity_tip") or "").strip()
        note = str(res.get("coaching_note") or "").strip()

        if not tip:
            tip = {
                "High Energy & Motivation": "Harness this flow state to finish your main quest or help a classmate.",
                "Balanced Focus": "Keep a steady Pomodoro rhythm with short breaks between study sessions.",
                "Slight Fatigue": "Take a 15-minute hydration and stretch break, then continue in 25-minute sprints.",
                "High Stress / Burnout Risk": "Step away from work now. Walk, breathe deeply for 2 minutes, then re-plan one small task.",
            }.get(detected, "Maintain steady pace with regular short breaks.")

        if not note:
            note = "Consistent progress matters far more than perfection. You are making continuous gains!"

        break_recommended = bool(res.get("break_recommended")) or detected in ("High Stress / Burnout Risk", "Slight Fatigue")
        needs_support = bool(res.get("needs_support")) or stress_count >= 3

        # 3. Grounded conversational response
        response_text = LLMService.generate_text(
            f'Student says: "{message}"\nDetected state: {detected}.\nRespond in a warm, supportive tone (2-3 sentences) that validates effort and encourages one small next step. Do not diagnose.',
            system_instruction="You are an empathetic AI academic mentor.",
        )

        return {
            "detected_state": detected,
            "wellness_score": wellness_score,
            "agent_response": response_text,
            "productivity_tip": tip,
            "coaching_note": note,
            "suggest_break": break_recommended,
            "needs_support": needs_support,
        }

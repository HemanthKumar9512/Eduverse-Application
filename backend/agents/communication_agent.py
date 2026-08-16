from services.llm_service import LLMService


class CommunicationAgent:
    """
    Layer 8: NLP Communication Intelligence
    Professional writing coach, SOP polisher, email enhancement, and grammar improver.
    """

    @staticmethod
    def polish_text(text: str, doc_type: str = "Email", tone: str = "Professional & Persuasive") -> dict:
        if not text.strip():
            return {"error": "Text content is empty."}

        prompt = f"""Rewrite and polish the following {doc_type} to a {tone} tone.

ORIGINAL TEXT:
{text[:2000]}

Return EXACTLY this JSON schema:
{{
  "polished_text": "full rewritten professional version",
  "key_changes": ["specific change 1", "specific change 2", "specific change 3"],
  "readability_score": 0,
  "tone_score": 0,
  "professionalism_rating": "9.4/10"
}}
readability_score and tone_score are 0-100. Preserve all factual details and names."""
        res = LLMService.generate_json(prompt, system_instruction="You are a professional communications coach for students and researchers.")

        if not isinstance(res, dict) or not res.get("polished_text"):
            return {
                "original_text": text,
                "polished_text": text,
                "improvements_made": ["Could not reach an LLM provider - returned original text unchanged."],
                "readability_score": 0,
                "tone_score": 0,
                "professionalism_rating": "N/A",
            }

        return {
            "original_text": text,
            "polished_text": str(res.get("polished_text", "")).strip(),
            "improvements_made": res.get("key_changes") or ["Restructured for professional clarity"],
            "readability_score": res.get("readability_score", 0),
            "tone_score": res.get("tone_score", 0),
            "professionalism_rating": str(res.get("professionalism_rating", "N/A")),
        }

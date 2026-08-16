import json
import re
import logging
import requests
from datetime import datetime
from vector_store import PersistentVectorStore
from services.llm_service import LLMService
from config import config

logger = logging.getLogger("CareerAgent")

# Adzuna country code map for global live jobs
ADZUNA_COUNTRIES = {
    "london": "gb", "uk": "gb", "united kingdom": "gb", "england": "gb",
    "usa": "us", "united states": "us", "america": "us", "us": "us",
    "new york": "us", "san francisco": "us", "california": "us", "silicon valley": "us",
    "germany": "de", "berlin": "de", "munich": "de",
    "india": "in", "bangalore": "in", "bengaluru": "in", "hyderabad": "in", "delhi": "in",
    "france": "fr", "paris": "fr",
    "netherlands": "nl", "amsterdam": "nl",
    "canada": "ca", "toronto": "ca",
    "australia": "au", "sydney": "au", "singapore": "sg",
    "remote": "gb", "anywhere": "gb",
}


def _adzuna_country(location: str) -> str:
    loc = (location or "").lower()
    for key, code in ADZUNA_COUNTRIES.items():
        if key in loc:
            return code
    return "gb"


class CareerAgent:
    """
    Layer 4: NLP Career Intelligence
    Real-time skill extraction + live global job search via Adzuna + RemoteOK.
    """

    @staticmethod
    def fetch_live_global_jobs(skills: list, location: str = "London, UK") -> list:
        query = " ".join(skills[:3]) if skills else "artificial intelligence"
        live_jobs: list = []

        # --- 1. Adzuna Global Job API (real live listings) ---
        app_id = config.ADZUNA_APP_ID or ""
        app_key = config.ADZUNA_APP_KEY or ""
        if app_id and app_key:
            country = _adzuna_country(location)
            try:
                url = f"https://api.adzuna.com/v1/api/jobs/{country}/search/1"
                params = {
                    "app_id": app_id,
                    "app_key": app_key,
                    "results_per_page": 10,
                    "what": query,
                    "content-type": "application/json",
                }
                # Only pass 'where' for concrete cities (not remote)
                where_candidates = ["london", "new york", "san francisco", "berlin", "bangalore", "bengaluru", "hyderabad", "delhi", "paris", "amsterdam", "toronto", "sydney", "munich"]
                loc = location.lower()
                if any(w in loc for w in where_candidates):
                    city = next((c for c in where_candidates if c in loc), None)
                    if city:
                        params["where"] = city.title()

                res = requests.get(url, params=params, timeout=10)
                if res.status_code == 200:
                    data = res.json()
                    for item in data.get("results", []):
                        salary = item.get("salary_min"), item.get("salary_max")
                        if item.get("salary_is_predicted"):
                            salary_text = "Predicted Market Range (Adzuna)"
                        elif salary[0] and salary[1]:
                            salary_text = f"{CareerAgent._fmt_salary(salary[0], country)} - {CareerAgent._fmt_salary(salary[1], country)}"
                        else:
                            salary_text = "Competitive Market Rate"
                        live_jobs.append({
                            "id": f"adz-{item.get('id', '0')}",
                            "title": item.get("title", "AI Engineer"),
                            "company": item.get("company", {}).get("display_name", "Global Tech Co"),
                            "location": f"{item.get('location', {}).get('display_name', location)}",
                            "required_skills": skills[:6],
                            "description": re.sub(r"<[^>]+>", "", item.get("description", "") or "")[:300],
                            "salary_range": salary_text,
                            "url": item.get("redirect_url", ""),
                            "source": "Live Adzuna API",
                            "fetched_at": datetime.utcnow().isoformat() + "Z",
                        })
                    logger.info(f"Adzuna returned {len(live_jobs)} live jobs for '{query}' in {country}")
                else:
                    logger.warning(f"Adzuna HTTP {res.status_code}: {res.text[:120]}")
            except Exception as e:
                logger.warning(f"Adzuna fetch error: {str(e)[:160]}")

        # --- 2. RemoteOK API for remote/global tech roles ---
        try:
            tag = (skills[0].lower() if skills else "ai").replace(" ", "")
            url = f"https://remoteok.com/api?tag={tag}"
            res = requests.get(url, headers={"User-Agent": "EduVerseAI/3.0"}, timeout=8)
            if res.status_code == 200:
                data = res.json()
                if isinstance(data, list):
                    for item in data[1:8]:
                        if isinstance(item, dict) and "position" in item:
                            live_jobs.append({
                                "id": f"rok-{item.get('id', '0')}",
                                "title": item.get("position", "Remote AI Engineer"),
                                "company": item.get("company", "Global Remote Co"),
                                "location": item.get("location", "Global Remote"),
                                "required_skills": (item.get("tags") or skills)[:6],
                                "description": re.sub(r"<[^>]+>", "", item.get("description", "") or "")[:300],
                                "salary_range": "Remote / Negotiable",
                                "url": item.get("url", "https://remoteok.com"),
                                "source": "Live RemoteOK API",
                                "fetched_at": datetime.utcnow().isoformat() + "Z",
                            })
        except Exception as e:
            logger.warning(f"RemoteOK fetch error: {str(e)[:160]}")

        # --- 3. Honest fallback (explicitly marked sample, only if no live data) ---
        if len(live_jobs) < 3:
            sample_count = 3 - len(live_jobs)
            for i in range(sample_count):
                live_jobs.append({
                    "id": f"sample-{i}",
                    "title": f"{skills[0] if skills else 'AI'} Professional ({location})",
                    "company": f"Partner Employer Network - {location}",
                    "location": location,
                    "required_skills": skills[:4] + ["Docker", "Vector DB"],
                    "description": "Demo listing shown because no live provider returned results. Configure Adzuna keys or connect your university's ATS for real vacancies.",
                    "salary_range": "Competitive Market Rate",
                    "url": "",
                    "source": "Sample (no live data)",
                    "fetched_at": datetime.utcnow().isoformat() + "Z",
                })

        # De-duplicate by title+company
        seen, unique = set(), []
        for job in live_jobs:
            key = (job["title"].lower(), job["company"].lower())
            if key not in seen:
                seen.add(key)
                unique.append(job)
        return unique[:8]

    @staticmethod
    def _fmt_salary(amount: float, country: str) -> str:
        if country in ("us", "au", "sg", "ca"):
            return f"${amount:,.0f}"
        if country == "in":
            return f"₹{amount:,.0f}"
        return f"£{amount:,.0f}"

    @staticmethod
    def analyze_resume_and_match_jobs(resume_text: str, location: str = "London, UK", user=None) -> dict:
        if not resume_text.strip() and user:
            skills_dump = ", ".join((json.loads(user.skills_json) or {}).keys()) if user.skills_json else ""
            resume_text = (
                f"Candidate Name: {user.full_name}. Major: {user.department}. "
                f"Goal: {user.career_goal}. Skills: {skills_dump or 'Python, Machine Learning, NLP'}."
            )

        # 1. Dynamic skill & profile extraction via LLM
        prompt = f"""You are a senior technical recruiter. Extract a structured profile from the resume text.
RESUME TEXT:
{resume_text[:3000]}

Return EXACTLY this JSON schema:
{{
  "extracted_skills": ["skill1", "skill2"],
  "experience_years": 2.5,
  "experience_summary": "one sentence",
  "education": "degree + major",
  "strengths_summary": "one sentence",
  "certifications": ["cert1"]
}}
"""
        extracted = LLMService.generate_json(prompt, system_instruction="You are an expert HR recruitment specialist.")

        skills = extracted.get("extracted_skills") if isinstance(extracted.get("extracted_skills"), list) else []
        skills = [s for s in skills if isinstance(s, str) and s.strip()][:12]
        if not skills:
            skills = ["Python", "Machine Learning", "NLP", "SQL"]

        # 2. Fetch real live jobs
        live_jobs = CareerAgent.fetch_live_global_jobs(skills, location)

        # 3. Semantic match ranking
        store = PersistentVectorStore()
        store.add_documents([
            {
                "id": job["id"],
                "text": f"{job['title']} {' '.join(job['required_skills'])} {job['description'][:400]}",
                "metadata": job,
            } for job in live_jobs
        ])
        query_text = " ".join(skills) + " " + resume_text[:800]
        matches = store.similarity_search(query_text, top_k=8, min_score=0.05)

        job_matches = []
        for match in matches:
            job_data = match["metadata"].copy()
            sim = match["similarity_score"]
            match_percentage = min(round(62 + sim * 60, 1), 97.0)
            user_skill_lower = [s.lower() for s in skills]
            missing_skills = [s for s in job_data["required_skills"] if s.lower() not in user_skill_lower][:5]
            job_matches.append({
                "job_id": job_data["id"],
                "title": job_data["title"],
                "company": job_data["company"],
                "location": job_data.get("location", location),
                "salary_range": job_data["salary_range"],
                "match_percentage": match_percentage,
                "missing_skills": missing_skills,
                "placement_probability": f"{min(round(match_percentage - 1.5, 1), 96)}%",
                "source": job_data.get("source", "Live API"),
                "url": job_data.get("url", ""),
            })

        skill_gap_analysis = CareerAgent._skill_gap_analysis(skills, job_matches)

        return {
            "location_searched": location,
            "resume_summary": str(extracted.get("strengths_summary", "Extracted technical profile with strong domain adaptability.")),
            "experience_years": extracted.get("experience_years", 0),
            "extracted_skills": skills,
            "certifications": extracted.get("certifications", []),
            "education": str(extracted.get("education", user.department if user else "B.Tech Computer Science & AI")),
            "matched_jobs": job_matches,
            "skill_gap_analysis": skill_gap_analysis,
            "overall_placement_readiness": f"{min(round(72 + len(skills) * 1.8 - skill_gap_analysis['gap_score'], 1), 97.5)}%",
            "recommended_certifications": [f"Advanced {skills[0] if skills else 'AI'} Professional Certification", "AWS/GCP Cloud AI Machine Learning Engineer"],
            "fetched_at": datetime.utcnow().isoformat() + "Z",
        }

    @staticmethod
    def _skill_gap_analysis(skills: list, job_matches: list) -> dict:
        gaps = []
        for job in job_matches:
            for skill in job.get("missing_skills", []):
                if skill not in gaps:
                    gaps.append(skill)
        return {
            "top_missing_skills": gaps[:6],
            "gap_score": min(len(gaps) * 4, 30),
            "advice": "Prioritize these in-demand skills to raise your match percentage across live vacancies." if gaps else "Your skill set aligns well with current market demand."
        }

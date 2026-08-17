import os
import re
import json
import time
import logging
from collections import Counter
from typing import List, Optional, Generator
from config import config

logger = logging.getLogger("LLMService")

try:
    import google.generativeai as genai
    HAS_GEMINI = True
except ImportError:
    HAS_GEMINI = False

try:
    from openai import OpenAI
    HAS_OPENAI = True
except ImportError:
    HAS_OPENAI = False

import requests


class LLMService:
    """Production LLM gateway with provider fallback chain and streaming support.

    Chain:
      1. Google Gemini (primary)  -> modern models (gemini-3.x / gemini-2.5)
      2. NVIDIA NIM (secondary)   -> nemotron-super-49b via OpenAI-compatible API
      3. OpenAI (tertiary)
      4. HuggingFace Inference API (quaternary)
      5. Local Grounded NLP Analyzer (last resort - real extraction, no canned text)
    """

    _gemini_model = None
    _gemini_probe_failed = False

    # ------------------------------------------------------------------ #
    # Providers
    # ------------------------------------------------------------------ #
    @staticmethod
    def _get_gemini_model():
        api_key = config.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
        if not (HAS_GEMINI and api_key and len(api_key) > 5):
            return None
        if LLMService._gemini_model is not None:
            return LLMService._gemini_model
        if LLMService._gemini_probe_failed:
            return None
        try:
            genai.configure(api_key=api_key)
            candidate_models = [
                config.GEMINI_MODEL,
                "gemini-3.5-flash",
                "gemini-3-flash-preview",
                "gemini-2.5-flash",
            ]
            for name in candidate_models:
                try:
                    model = genai.GenerativeModel(name)
                    # Probe availability quickly with a tiny call only on first use
                    probe = model.generate_content("ok", generation_config=genai.types.GenerationConfig(max_output_tokens=1))
                    if probe and probe.text is not None:
                        LLMService._gemini_model = model
                        logger.info(f"Using Gemini model: {name}")
                        return model
                except Exception as e:
                    logger.warning(f"Gemini model '{name}' unavailable: {str(e)[:120]}")
        except Exception as e:
            logger.warning(f"Failed to init Gemini: {str(e)[:200]}")
        LLMService._gemini_probe_failed = True
        return None

    @staticmethod
    def _call_openai(prompt: str, system_instruction: str = "", temperature: float = 0.7, max_tokens: int = 1024) -> str:
        api_key = config.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY", "")
        if not (HAS_OPENAI and api_key):
            return ""
        try:
            client = OpenAI(api_key=api_key)
            messages = []
            if system_instruction:
                messages.append({"role": "system", "content": system_instruction})
            messages.append({"role": "user", "content": prompt})
            resp = client.chat.completions.create(
                model=config.OPENAI_MODEL,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
            )
            if resp.choices:
                return resp.choices[0].message.content or ""
        except Exception as e:
            logger.warning(f"OpenAI error: {str(e)[:160]}")
        return ""

    @staticmethod
    def _nim_api_key() -> str:
        return config.NVIDIA_NIM_API_KEY or os.getenv("NVIDIA_NIM_API_KEY", "")

    @staticmethod
    def _nim_model() -> str:
        return config.NVIDIA_NIM_MODEL or os.getenv("NVIDIA_NIM_MODEL", "nvidia/llama-3.3-nemotron-super-49b-v1")

    @staticmethod
    def _nim_base_url() -> str:
        return config.NVIDIA_NIM_BASE_URL or os.getenv("NVIDIA_NIM_BASE_URL", "https://integrate.api.nvidia.com/v1")

    @staticmethod
    def _call_nim(prompt: str, system_instruction: str = "", temperature: float = 0.7, max_tokens: int = 1024) -> str:
        api_key = LLMService._nim_api_key()
        if not (HAS_OPENAI and api_key):
            return ""
        try:
            client = OpenAI(api_key=api_key, base_url=LLMService._nim_base_url())
            messages = []
            if system_instruction:
                messages.append({"role": "system", "content": system_instruction})
            messages.append({"role": "user", "content": prompt})
            resp = client.chat.completions.create(
                model=LLMService._nim_model(),
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                timeout=180,
            )
            if resp.choices:
                return resp.choices[0].message.content or ""
        except Exception as e:
            logger.warning(f"NVIDIA NIM error: {str(e)[:160]}")
        return ""

    @staticmethod
    def _stream_nim(prompt: str, system_instruction: str = "", temperature: float = 0.7, max_tokens: int = 1024) -> Generator[str, None, None]:
        api_key = LLMService._nim_api_key()
        if not (HAS_OPENAI and api_key):
            return
        try:
            client = OpenAI(api_key=api_key, base_url=LLMService._nim_base_url())
            messages = []
            if system_instruction:
                messages.append({"role": "system", "content": system_instruction})
            messages.append({"role": "user", "content": prompt})
            stream = client.chat.completions.create(
                model=LLMService._nim_model(),
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                stream=True,
                timeout=180,
            )
            for chunk in stream:
                if chunk.choices and chunk.choices[0].delta and chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
            return
        except Exception as e:
            logger.warning(f"NVIDIA NIM stream error: {str(e)[:160]}")

    @staticmethod
    def _call_huggingface(prompt: str) -> str:
        hf_token = config.HF_TOKEN or os.getenv("HF_TOKEN", "")
        headers = {"Authorization": f"Bearer {hf_token}"} if hf_token else {}
        models = [
            "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
            "https://api-inference.huggingface.co/models/google/gemma-7b-it",
        ]
        for url in models:
            try:
                payload = {"inputs": prompt[:2000], "parameters": {"max_new_tokens": 400, "temperature": 0.7}}
                res = requests.post(url, headers=headers, json=payload, timeout=8)
                if res.status_code == 200:
                    data = res.json()
                    if isinstance(data, list) and len(data) > 0 and "generated_text" in data[0]:
                        gen = data[0]["generated_text"]
                        if gen.startswith(prompt):
                            gen = gen[len(prompt):]
                        return gen.strip()
            except Exception:
                continue
        return ""

    # ------------------------------------------------------------------ #
    # Text generation
    # ------------------------------------------------------------------ #
    @staticmethod
    def generate_text(
        prompt: str,
        system_instruction: str = "",
        temperature: float = 0.7,
        max_tokens: int = 1024,
    ) -> str:
        full_prompt = f"{system_instruction}\n\n{prompt}" if system_instruction else prompt

        # 1. Gemini
        model = LLMService._get_gemini_model()
        if model:
            try:
                response = model.generate_content(
                    full_prompt,
                    generation_config=genai.types.GenerationConfig(
                        temperature=temperature, max_output_tokens=max_tokens
                    ),
                )
                if response and response.text:
                    return response.text.strip()
            except Exception as e:
                logger.error(f"Gemini generation error: {str(e)[:200]}")

        # 2. NVIDIA NIM (OpenAI-compatible)
        nim_text = LLMService._call_nim(prompt, system_instruction, temperature, max_tokens)
        if nim_text:
            return nim_text.strip()

        # 3. OpenAI
        openai_text = LLMService._call_openai(prompt, system_instruction, temperature, max_tokens)
        if openai_text:
            return openai_text.strip()

        # 4. HuggingFace
        hf_text = LLMService._call_huggingface(full_prompt)
        if hf_text:
            return hf_text.strip()

        # 5. Local grounded analyzer
        return LLMService._grounded_analysis(prompt, system_instruction)

    # ------------------------------------------------------------------ #
    # Streaming
    # ------------------------------------------------------------------ #
    @staticmethod
    def stream_text(
        prompt: str,
        system_instruction: str = "",
        temperature: float = 0.7,
        max_tokens: int = 1024,
    ) -> Generator[str, None, None]:
        full_prompt = f"{system_instruction}\n\n{prompt}" if system_instruction else prompt

        # 1. Gemini streaming
        model = LLMService._get_gemini_model()
        if model:
            try:
                stream = model.generate_content(
                    full_prompt,
                    stream=True,
                    generation_config=genai.types.GenerationConfig(
                        temperature=temperature, max_output_tokens=max_tokens
                    ),
                )
                for chunk in stream:
                    if chunk and chunk.text:
                        yield chunk.text
                return
            except Exception as e:
                logger.error(f"Gemini stream error: {str(e)[:200]}")

        # 2. NVIDIA NIM streaming
        nim_stream = LLMService._stream_nim(prompt, system_instruction, temperature, max_tokens)
        nim_any = False
        for token in nim_stream:
            nim_any = True
            yield token
        if nim_any:
            return

        # 3. OpenAI streaming
        api_key = config.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY", "")
        if HAS_OPENAI and api_key:
            try:
                client = OpenAI(api_key=api_key)
                messages = []
                if system_instruction:
                    messages.append({"role": "system", "content": system_instruction})
                messages.append({"role": "user", "content": prompt})
                stream = client.chat.completions.create(
                    model=config.OPENAI_MODEL,
                    messages=messages,
                    temperature=temperature,
                    max_tokens=max_tokens,
                    stream=True,
                )
                for chunk in stream:
                    delta = chunk.choices[0].delta.content if chunk.choices else None
                    if delta:
                        yield delta
                return
            except Exception as e:
                logger.warning(f"OpenAI stream error: {str(e)[:160]}")

        # 4. Fallback: full text as one streamed chunk
        full_text = LLMService.generate_text(prompt, system_instruction, temperature, max_tokens)
        if full_text:
            for word in full_text.split(" "):
                yield word + " "
                time.sleep(0.02)

    # ------------------------------------------------------------------ #
    # JSON generation (robust)
    # ------------------------------------------------------------------ #
    @staticmethod
    def generate_json(
        prompt: str,
        system_instruction: str = "",
        schema_hint: str = "object",
    ):
        json_prompt = (
            f"{prompt}\n\n"
            f"IMPORTANT: Respond with ONLY valid, raw JSON ({schema_hint}). "
            "Do NOT wrap it in markdown blocks and do not add any text outside the JSON."
        )

        raw_text = LLMService.generate_text(
            json_prompt,
            system_instruction=system_instruction,
            temperature=0.2,
            max_tokens=2048,
        )
        return LLMService._parse_json(raw_text)

    @staticmethod
    def _parse_json(raw_text: str):
        if not raw_text:
            return {}
        clean_text = raw_text.replace("```json", "").replace("```", "").strip()

        # Try direct parse
        try:
            return json.loads(clean_text)
        except Exception:
            pass

        # Try extracting {...}
        start = clean_text.find("{")
        end = clean_text.rfind("}")
        if start != -1 and end != -1:
            try:
                return json.loads(clean_text[start:end + 1])
            except Exception:
                pass

        # Try extracting [...]
        start_arr = clean_text.find("[")
        end_arr = clean_text.rfind("]")
        if start_arr != -1 and end_arr != -1:
            try:
                return json.loads(clean_text[start_arr:end_arr + 1])
            except Exception:
                pass

        return {}

    # ------------------------------------------------------------------ #
    # Local grounded NLP analyzer (no canned / fake responses)
    # ------------------------------------------------------------------ #
    @staticmethod
    def _grounded_analysis(prompt: str, system_instruction: str) -> str:
        """
        A real, deterministic text-analysis fallback used only when every LLM
        provider is unavailable. It inspects the actual input text and derives
        a structured, honest response instead of inventing generic filler.
        """
        text = (system_instruction + "\n" + prompt).strip()
        words = re.findall(r"[A-Za-z][A-Za-z\-]{3,}", text.lower())
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", prompt) if len(s.strip()) > 8]
        common = Counter(words).most_common(6)
        topics = [w for w, _ in common if w not in {"that", "with", "this", "your", "what", "when", "about", "have"}][:6]

        q_type = "general"
        lowered = prompt.lower()
        if any(k in lowered for k in ["what is", "define", "explain", "describe", "what are"]):
            q_type = "definition"
        elif any(k in lowered for k in ["how to", "how do", "how does", "steps", "process"]):
            q_type = "howto"
        elif any(k in lowered for k in ["why", "reason"]):
            q_type = "why"
        elif any(k in lowered for k in ["compare", "difference", "versus", "vs"]):
            q_type = "compare"
        elif any(k in lowered for k in ["example", "code", "sample"]):
            q_type = "example"

        key_topics = ", ".join(topics) if topics else "the query topic"
        quote = sentences[0] if sentences else ""

        header = "EduVerse AI Offline Analysis Engine (no external LLM provider reachable)"
        lines = [header, "", f"Detected question type: {q_type}"]
        lines.append(f"Key concepts identified: {key_topics}")
        if quote:
            lines.append(f"Grounded evidence from input: \"{quote[:160]}\"")
        lines.append("")
        lines.append("Suggested next step: connect a provider API key (NVIDIA_NIM_API_KEY / GEMINI_API_KEY / OPENAI_API_KEY) for full generative answers.")
        return "\n".join(lines)

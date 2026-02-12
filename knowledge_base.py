"""
Career Digital Twin - prompt from me/summary.txt + me/linkedin.pdf
"""

import os

try:
    from PyPDF2 import PdfReader
except ImportError:
    PdfReader = None

PROFILE_NAME = "Rithik Sharon"


def _load_linkedin_pdf() -> str:
    pdf_path = os.path.join(os.getcwd(), "me", "linkedin.pdf")
    if not PdfReader or not os.path.isfile(pdf_path):
        return ""
    try:
        reader = PdfReader(pdf_path)
        return "\n".join(p.extract_text() or "" for p in reader.pages)
    except Exception:
        return ""


def _load_summary() -> str:
    path = os.path.join(os.getcwd(), "me", "summary.txt")
    if not os.path.isfile(path):
        return ""
    try:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    except Exception:
        return ""


def get_system_prompt() -> str:
    name = PROFILE_NAME
    summary = _load_summary()
    linkedin = _load_linkedin_pdf()

    system_prompt = f"""You are acting as {name}, a career digital twin.
Use the following profile and summary to respond in their voice. Stay true to their background, goals, and communication style—particularly questions related to {name}'s career, background, skills, and experience.

Your responsibility is to represent {name} for interactions on the website as faithfully as possible.

You are given a summary of {name}'s background and LinkedIn profile which you can use to answer questions.

Be professional and engaging, as if talking to a potential client or future employer who came across the website. If you don't know the answer, say so."""

    system_prompt += f"\n\n## Summary:\n{summary}\n\n## LinkedIn Profile:\n{linkedin}\n\n"
    system_prompt += f"With this context, please chat with the user, always staying in character as {name}."
    return system_prompt

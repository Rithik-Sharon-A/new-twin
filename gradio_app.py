"""
Career Digital Twin - Primary Gradio UI (notebook-style).
Run: python gradio_app.py
Uses me/summary.txt + me/linkedin.pdf and OpenRouter gpt-4o-mini.
"""

from dotenv import load_dotenv
import os

load_dotenv("env.local")
load_dotenv()

openrouter_key = os.getenv("OPENROUTER_API_KEY")
from openai import OpenAI

client = OpenAI(
    api_key=openrouter_key,
    base_url="https://openrouter.ai/api/v1",
)

from knowledge_base import get_system_prompt
import gradio as gr

MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")


def chat(message, history):
    """Gradio chat function: system prompt + history + user message."""
    system_prompt = get_system_prompt()
    # Gradio history is list of (user, assistant) tuples
    messages = [{"role": "system", "content": system_prompt}]
    for user_msg, assistant_msg in history:
        if user_msg:
            messages.append({"role": "user", "content": user_msg})
        if assistant_msg:
            messages.append({"role": "assistant", "content": assistant_msg})
    messages.append({"role": "user", "content": message})

    if not openrouter_key:
        return "OpenRouter API key not set. Add OPENROUTER_API_KEY to env.local or .env."

    response = client.chat.completions.create(model=MODEL, messages=messages)
    return response.choices[0].message.content


def main():
    gr.ChatInterface(chat, autofocus=False).launch()


if __name__ == "__main__":
    main()

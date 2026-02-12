"""
Career Digital Twin - Python Backend with OpenAI SDK
FastAPI that serves the chatbot with RAG capabilities
"""

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from openai import OpenAI
import os
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from knowledge_base import get_system_prompt

# Load environment variables (env.local first, then .env)
load_dotenv("env.local")
load_dotenv()

app = FastAPI(title="Career Digital Twin API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client with OpenRouter
client = OpenAI(
    api_key=os.getenv('OPENROUTER_API_KEY'),
    base_url="https://openrouter.ai/api/v1"
)

# Configuration (primary: gpt-4o-mini via OpenRouter, notebook-style)
CONFIG = {
    'MODEL': os.getenv('OPENROUTER_MODEL', 'openai/gpt-4o-mini'),
    'MAX_TOKENS': 1024,
    'TEMPERATURE': 0.7
}


class ChatMessage(BaseModel):
    role: str = Field(..., description="user or assistant")
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    history: list[ChatMessage] = Field(default_factory=list)


class ChatResponse(BaseModel):
    response: str
    source: str = "openai"
    model: str | None = None
    error: str | None = None


def get_fallback_response(_message: str) -> str:
    """Single fallback when API is unavailable."""
    return "I'm having trouble reaching the AI right now. Please try again or contact Rithik at rithiksharon.a@gmail.com."


@app.post('/api/chat', response_model=ChatResponse)
def chat(body: ChatRequest):
    """Main chat endpoint; supports optional conversation history (notebook-style)."""
    user_message = body.message
    history = body.history

    try:
        system_prompt = get_system_prompt()
        messages = [{"role": "system", "content": system_prompt}]
        for h in history:
            if h.role in ("user", "assistant") and h.content:
                messages.append({"role": h.role, "content": h.content})
        messages.append({"role": "user", "content": user_message})

        if not os.getenv('OPENROUTER_API_KEY'):
            return ChatResponse(
                response="OpenRouter API key is not set. Add OPENROUTER_API_KEY to env.local or .env and restart the server (python app.py).",
                source='fallback'
            )

        response = client.chat.completions.create(
            model=CONFIG['MODEL'],
            messages=messages,
            max_tokens=CONFIG['MAX_TOKENS'],
            temperature=CONFIG['TEMPERATURE'],
            extra_headers={
                "HTTP-Referer": "https://github.com/Rithik-Sharon-A/career-digital-twin-",
                "X-Title": "Career Digital Twin - Rithik Sharon A"
            }
        )
        ai_response = response.choices[0].message.content
        return ChatResponse(
            response=ai_response,
            source='openai',
            model=CONFIG['MODEL']
        )
    except Exception as e:
        print(f"Error: {str(e)}")
        return ChatResponse(
            response=get_fallback_response(user_message),
            source='fallback',
            error=str(e)
        )


@app.get('/api/health')
def health():
    """Health check endpoint (for Render health checks)."""
    return {
        'status': 'healthy',
        'model': CONFIG['MODEL'],
        'api_configured': bool(os.getenv('OPENROUTER_API_KEY'))
    }

# Serve frontend from public/ (only HTML/JS/CSS, no .py or secrets)
_public_dir = Path(__file__).resolve().parent / "public"
app.mount("/", StaticFiles(directory=str(_public_dir), html=True), name="static")


if __name__ == '__main__':
    if not os.getenv('OPENROUTER_API_KEY'):
        print('WARNING: OPENROUTER_API_KEY not found (set it in Render env vars or local .env)')
        print('The chatbot will use fallback responses')
    else:
        print('OpenRouter API key loaded successfully')

    port = int(os.getenv('PORT', 5000))
    print('Career Digital Twin API (FastAPI)')
    print(f'Using model: {CONFIG["MODEL"]} via OpenRouter')
    print(f'Listening on: http://0.0.0.0:{port}')

    import uvicorn
    uvicorn.run(app, host='0.0.0.0', port=port)

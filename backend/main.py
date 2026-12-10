import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from openai import AsyncOpenAI, APIConnectionError, APIStatusError, RateLimitError

app = FastAPI(title="NEXORA AI", version="1.1.0")

origins = [
    item.strip()
    for item in os.getenv(
        "ALLOWED_ORIGINS",
        "https://inventorbl4ze.github.io,http://localhost:5173"
    ).split(",")
    if item.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    username: str = Field(default="guest", max_length=80)

def get_client():
    key = os.getenv("OPENAI_API_KEY")
    if not key:
        return None
    return AsyncOpenAI(api_key=key)

@app.get("/health")
async def health():
    return {
        "ok": True,
        "service": "NEXORA AI",
        "provider": "OpenAI",
        "api_key_configured": bool(os.getenv("OPENAI_API_KEY")),
        "model": os.getenv("OPENAI_MODEL", "gpt-5.5"),
    }

@app.post("/api/chat")
async def chat(body: ChatRequest):
    client = get_client()
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="NEXORA is not configured yet. Add OPENAI_API_KEY to your backend hosting environment variables."
        )

    model = os.getenv("OPENAI_MODEL", "gpt-5.5")
    try:
        response = await client.responses.create(
            model=model,
            instructions=(
                "You are NEXORA, a helpful, honest, age-appropriate AI assistant. "
                "Be clear, respectful, and useful. Explain uncertainty honestly. "
                "Do not claim to have performed actions or accessed information "
                "that you have not actually accessed."
            ),
            input=body.message,
            max_output_tokens=2048,
        )
        answer = (response.output_text or "").strip()
        if not answer:
            raise HTTPException(
                status_code=502,
                detail="The AI provider returned an empty response."
            )
        return {"reply": answer, "model": model, "provider": "OpenAI"}
    except RateLimitError as exc:
        raise HTTPException(
            status_code=429,
            detail="The OpenAI API rate limit or usage quota was reached. Check the API project limits."
        ) from exc
    except APIStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"OpenAI returned an API error (HTTP {exc.status_code}). Check the selected model and API project."
        ) from exc
    except APIConnectionError as exc:
        raise HTTPException(
            status_code=502,
            detail="NEXORA could not connect to OpenAI. Please try again."
        ) from exc
    finally:
        await client.close()

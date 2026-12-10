import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import httpx

app = FastAPI(title="NEXORA AI", version="1.0.0")
origins = [x.strip() for x in os.getenv("ALLOWED_ORIGINS", "https://inventorbl4ze.github.io,http://localhost:5173").split(",") if x.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=["GET","POST","OPTIONS"], allow_headers=["Content-Type","Authorization"])

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    username: str = Field(default="guest", max_length=80)

@app.get("/health")
async def health():
    return {"ok": True, "service": "NEXORA AI", "api_key_configured": bool(os.getenv("GEMINI_API_KEY"))}

@app.post("/api/chat")
async def chat(body: ChatRequest):
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        raise HTTPException(status_code=503, detail="NEXORA AI is not configured yet. Add GEMINI_API_KEY to backend hosting secrets.")
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {"systemInstruction":{"parts":[{"text":"You are NEXORA, a helpful, honest, age-appropriate AI assistant. Be clear, respectful and safe. Never claim capabilities or current information you do not have."}]},"contents":[{"role":"user","parts":[{"text":body.message}]}],"generationConfig":{"temperature":0.7,"maxOutputTokens":2048}}
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(url, params={"key":key}, json=payload)
            response.raise_for_status()
            data = response.json()
        parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
        reply = "".join(p.get("text","") for p in parts).strip()
        if not reply:
            raise HTTPException(status_code=502, detail="The AI provider returned an empty response.")
        return {"reply":reply, "model":model}
    except httpx.HTTPStatusError as exc:
        raise HTTPException(status_code=502, detail=f"AI provider error ({exc.response.status_code}). Check model and API configuration.") from exc
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail="Could not connect to the AI provider.") from exc
